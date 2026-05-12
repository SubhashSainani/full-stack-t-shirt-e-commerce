import bcrypt from 'bcrypt';
import type { PrismaClient } from '@prisma/client';
import { Role } from '@prisma/client';
import { env } from '../config/env';
import { AppError } from '../utils/errors';
import { publicUser, signAccessToken, signRefreshToken } from '../utils/jwt';
import { hashToken, refreshExpiry } from '../utils/tokens';

export const registerUser = async (
  db: PrismaClient,
  input: { email: string; password: string; name: string }
) => {
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) throw new AppError(409, 'Email is already registered', 'EMAIL_EXISTS');

  const password = await bcrypt.hash(input.password, 12);
  const user = await db.user.create({
    data: {
      email: input.email.toLowerCase(),
      password,
      name: input.name,
      role: Role.CUSTOMER,
      cart: { create: {} }
    }
  });

  return createAuthSession(db, user);
};

export const loginUser = async (db: PrismaClient, input: { email: string; password: string }) => {
  const user = await db.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (!user) throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');

  const validPassword = await bcrypt.compare(input.password, user.password);
  if (!validPassword) throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');

  return createAuthSession(db, user);
};

export const createAuthSession = async (
  db: PrismaClient,
  user: Parameters<typeof publicUser>[0]
) => {
  const safeUser = publicUser(user);
  const accessToken = signAccessToken(safeUser);
  const refreshToken = signRefreshToken(safeUser);

  await db.refreshToken.create({
    data: {
      userId: safeUser.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: refreshExpiry(env.REFRESH_TOKEN_TTL_DAYS)
    }
  });

  return { user: safeUser, accessToken, refreshToken };
};

export const rotateRefreshToken = async (db: PrismaClient, token: string, userId: string) => {
  const tokenHash = hashToken(token);
  const stored = await db.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: true }
  });

  if (!stored || stored.userId !== userId || stored.revokedAt || stored.expiresAt < new Date()) {
    throw new AppError(401, 'Invalid refresh token', 'INVALID_REFRESH_TOKEN');
  }

  await db.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() }
  });

  return createAuthSession(db, stored.user);
};

export const revokeRefreshToken = async (db: PrismaClient, token?: string) => {
  if (!token) return;
  await db.refreshToken
    .update({
      where: { tokenHash: hashToken(token) },
      data: { revokedAt: new Date() }
    })
    .catch(() => undefined);
};


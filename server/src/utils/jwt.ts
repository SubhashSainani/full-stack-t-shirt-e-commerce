import jwt from 'jsonwebtoken';
import type { Role, User } from '@prisma/client';
import { env } from '../config/env';

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

type JwtPayload = {
  sub: string;
  email: string;
  name: string;
  role: Role;
};

export const publicUser = (user: Pick<User, 'id' | 'email' | 'name' | 'role'>): AuthUser => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role
});

export const signAccessToken = (user: AuthUser) =>
  jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.ACCESS_TOKEN_TTL } as jwt.SignOptions
  );

export const signRefreshToken = (user: AuthUser) =>
  jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    env.JWT_REFRESH_SECRET,
    { expiresIn: `${env.REFRESH_TOKEN_TTL_DAYS}d` } as jwt.SignOptions
  );

export const verifyAccessToken = (token: string): JwtPayload => jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;

export const verifyRefreshToken = (token: string): JwtPayload => jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload;


import type { Request, Response } from 'express';
import { env, isProduction } from '../config/env';
import { prisma } from '../utils/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/errors';
import { registerUser, loginUser, rotateRefreshToken, revokeRefreshToken } from '../services/auth.service';
import { verifyRefreshToken } from '../utils/jwt';

const refreshCookie = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax' as const,
  path: '/auth',
  maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
};

const setRefreshCookie = (res: Response, token: string) => {
  res.cookie('refreshToken', token, refreshCookie);
};

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(prisma, req.validated?.body as { email: string; password: string; name: string });
  setRefreshCookie(res, result.refreshToken);
  res.status(201).json({ user: result.user, accessToken: result.accessToken });
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(prisma, req.validated?.body as { email: string; password: string });
  setRefreshCookie(res, result.refreshToken);
  res.json({ user: result.user, accessToken: result.accessToken });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new AppError(401, 'Refresh token is required', 'REFRESH_REQUIRED');

  const payload = verifyRefreshToken(token);
  const result = await rotateRefreshToken(prisma, token, payload.sub);
  setRefreshCookie(res, result.refreshToken);
  res.json({ user: result.user, accessToken: result.accessToken });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await revokeRefreshToken(prisma, req.cookies?.refreshToken);
  res.clearCookie('refreshToken', { ...refreshCookie, maxAge: undefined });
  res.status(204).send();
});


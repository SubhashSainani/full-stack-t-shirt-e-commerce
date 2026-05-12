import crypto from 'crypto';

export const hashToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

export const refreshExpiry = (days: number) => {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + days);
  return expiresAt;
};


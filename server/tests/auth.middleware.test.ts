import express from 'express';
import request from 'supertest';
import { Role } from '@prisma/client';
import { authenticate, requireRole } from '../src/middleware/auth';
import { errorHandler } from '../src/middleware/error';
import { signAccessToken } from '../src/utils/jwt';

const buildApp = () => {
  const app = express();
  app.get('/me', authenticate, (req, res) => res.json({ user: req.user }));
  app.get('/admin', authenticate, requireRole(Role.ADMIN), (_req, res) => res.json({ ok: true }));
  app.use(errorHandler);
  return app;
};

describe('auth middleware', () => {
  it('rejects requests without a bearer token', async () => {
    const response = await request(buildApp()).get('/me');
    expect(response.status).toBe(401);
    expect(response.body.code).toBe('AUTH_REQUIRED');
  });

  it('attaches the access-token user to the request', async () => {
    const token = signAccessToken({
      id: 'user_123',
      email: 'sam@example.com',
      name: 'Sam',
      role: Role.CUSTOMER
    });

    const response = await request(buildApp()).get('/me').set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe('sam@example.com');
  });

  it('enforces admin role checks', async () => {
    const token = signAccessToken({
      id: 'user_123',
      email: 'sam@example.com',
      name: 'Sam',
      role: Role.CUSTOMER
    });

    const response = await request(buildApp()).get('/admin').set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(403);
    expect(response.body.code).toBe('FORBIDDEN');
  });
});


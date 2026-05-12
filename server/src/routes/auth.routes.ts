import { Router } from 'express';
import { z } from 'zod';
import { login, logout, refresh, register } from '../controllers/auth.controller';
import { validate } from '../middleware/validate';

const router = Router();

const credentialsSchema = z.object({
  email: z.string().email().transform((value) => value.toLowerCase()),
  password: z.string().min(8)
});

router.post(
  '/register',
  validate({
    body: credentialsSchema.extend({
      name: z.string().min(2).max(80)
    })
  }),
  register
);
router.post('/login', validate({ body: credentialsSchema }), login);
router.post('/refresh', refresh);
router.post('/logout', logout);

export default router;


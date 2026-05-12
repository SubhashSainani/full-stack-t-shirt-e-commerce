import { Router } from 'express';
import { z } from 'zod';
import { checkout } from '../controllers/checkout.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.post(
  '/',
  authenticate,
  validate({
    body: z.object({
      shippingAddress: z.record(z.unknown()),
      couponCode: z.string().optional()
    })
  }),
  checkout
);

export default router;


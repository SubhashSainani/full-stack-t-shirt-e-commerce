import { Router } from 'express';
import { z } from 'zod';
import { validateCoupon } from '../controllers/coupons.controller';
import { validate } from '../middleware/validate';

const router = Router();

router.post(
  '/validate',
  validate({ body: z.object({ code: z.string().min(2), subtotal: z.number().min(0) }) }),
  validateCoupon
);

export default router;


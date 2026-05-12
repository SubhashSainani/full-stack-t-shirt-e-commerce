import { Router } from 'express';
import { z } from 'zod';
import { getOrder, listOrders } from '../controllers/orders.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.use(authenticate);
router.get('/', listOrders);
router.get('/:id', validate({ params: z.object({ id: z.string().min(1) }) }), getOrder);

export default router;


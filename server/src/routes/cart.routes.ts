import { Router } from 'express';
import { z } from 'zod';
import { addItem, deleteItem, getCart, patchItem } from '../controllers/cart.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.use(authenticate);
router.get('/', getCart);
router.post('/items', validate({ body: z.object({ variantId: z.string().min(1), quantity: z.number().int().min(1).max(99) }) }), addItem);
router.patch('/items/:id', validate({ params: z.object({ id: z.string().min(1) }), body: z.object({ quantity: z.number().int().min(0).max(99) }) }), patchItem);
router.delete('/items/:id', validate({ params: z.object({ id: z.string().min(1) }) }), deleteItem);

export default router;


import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { dashboard } from '../controllers/admin.controller';
import { createCoupon, deleteCoupon, listCoupons, updateCoupon } from '../controllers/coupons.controller';
import {
  createProduct,
  deleteProduct,
  updateProduct,
  updateVariantStock,
  listAdminProducts
} from '../controllers/products.controller';
import { listAdminOrders, updateOrderStatus } from '../controllers/orders.controller';
import { uploadImage } from '../controllers/upload.controller';
import { authenticate, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { productPayloadSchema } from './product.routes';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.use(authenticate, requireRole(Role.ADMIN));
router.get('/dashboard', dashboard);

router.get('/products', listAdminProducts);
router.post('/products', validate({ body: productPayloadSchema }), createProduct);
router.put('/products/:id', validate({ params: z.object({ id: z.string().min(1) }), body: productPayloadSchema.partial() }), updateProduct);
router.delete('/products/:id', validate({ params: z.object({ id: z.string().min(1) }) }), deleteProduct);
router.patch(
  '/products/:id/variants/:variantId',
  validate({
    params: z.object({ id: z.string().min(1), variantId: z.string().min(1) }),
    body: z.object({ stock: z.number().int().min(0) })
  }),
  updateVariantStock
);

router.patch(
  '/orders/:id/status',
  validate({
    params: z.object({ id: z.string().min(1) }),
    body: z.object({ status: z.enum(['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']) })
  }),
  updateOrderStatus
);
router.get(
  '/orders',
  validate({ query: z.object({ status: z.enum(['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']).optional() }) }),
  listAdminOrders
);

const couponSchema = z.object({
  code: z.string().min(2).max(40),
  discountType: z.enum(['PERCENT', 'FIXED']),
  value: z.number().positive(),
  maxUses: z.number().int().positive().optional(),
  expiresAt: z.string().datetime().optional(),
  isActive: z.boolean().optional()
});

router.get('/coupons', listCoupons);
router.post('/coupons', validate({ body: couponSchema }), createCoupon);
router.put('/coupons/:id', validate({ params: z.object({ id: z.string().min(1) }), body: couponSchema.partial() }), updateCoupon);
router.delete('/coupons/:id', validate({ params: z.object({ id: z.string().min(1) }) }), deleteCoupon);
router.post('/upload', upload.single('image'), uploadImage);

export default router;

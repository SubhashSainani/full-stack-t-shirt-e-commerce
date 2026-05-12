import { Router } from 'express';
import { ProductCategory, Size } from '@prisma/client';
import { z } from 'zod';
import {
  createReview,
  getProductBySlug,
  getProducts,
  getReviews
} from '../controllers/products.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.get(
  '/',
  validate({
    query: z.object({
      category: z.string().optional(),
      size: z.string().optional(),
      color: z.string().optional(),
      minPrice: z.coerce.number().min(0).optional(),
      maxPrice: z.coerce.number().min(0).optional(),
      sort: z.enum(['price_asc', 'price_desc', 'newest', 'rating']).default('newest'),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(60).default(12)
    })
  }),
  getProducts
);

router.get('/:slug', validate({ params: z.object({ slug: z.string().min(1) }) }), getProductBySlug);
router.get('/:id/reviews', validate({ params: z.object({ id: z.string().min(1) }) }), getReviews);
router.post(
  '/:id/reviews',
  authenticate,
  validate({
    params: z.object({ id: z.string().min(1) }),
    body: z.object({ rating: z.number().int().min(1).max(5), body: z.string().min(5).max(1000) })
  }),
  createReview
);

export const productPayloadSchema = z.object({
  name: z.string().min(2),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  description: z.string().min(20),
  basePrice: z.number().positive(),
  category: z.nativeEnum(ProductCategory),
  tags: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
  images: z
    .array(z.object({ url: z.string().url(), alt: z.string().min(2), sortOrder: z.number().int().min(0).optional() }))
    .optional(),
  variants: z
    .array(
      z.object({
        size: z.nativeEnum(Size),
        color: z.string().min(2),
        colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        stock: z.number().int().min(0),
        sku: z.string().min(3)
      })
    )
    .optional()
});

export default router;

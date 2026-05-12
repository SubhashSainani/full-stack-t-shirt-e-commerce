import { ProductCategory, Size } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { notFound } from '../utils/errors';
import { averageRating, toNumber } from '../utils/format';
import { listProducts } from '../services/product.service';

export const getProducts = asyncHandler(async (req, res) => {
  const result = await listProducts(req.validated?.query as Parameters<typeof listProducts>[0]);
  res.json(result);
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.validated?.params as { slug: string };
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: { orderBy: [{ color: 'asc' }, { size: 'asc' }] },
      reviews: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' }
      }
    }
  });
  if (!product || !product.isActive) throw notFound('Product');
  res.json({
    ...product,
    basePrice: toNumber(product.basePrice),
    averageRating: averageRating(product.reviews),
    reviewCount: product.reviews.length
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const body = req.validated?.body as {
    name: string;
    slug: string;
    description: string;
    basePrice: number;
    category: ProductCategory;
    tags?: string[];
    images?: { url: string; alt: string; sortOrder?: number }[];
    variants?: { size: Size; color: string; colorHex: string; stock: number; sku: string }[];
    isActive?: boolean;
  };

  const product = await prisma.product.create({
    data: {
      name: body.name,
      slug: body.slug,
      description: body.description,
      basePrice: body.basePrice,
      category: body.category,
      tags: body.tags ?? [],
      isActive: body.isActive ?? true,
      images: { create: body.images ?? [] },
      variants: { create: body.variants ?? [] }
    },
    include: { images: true, variants: true }
  });
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.validated?.params as { id: string };
  const body = req.validated?.body as {
    name?: string;
    slug?: string;
    description?: string;
    basePrice?: number;
    category?: ProductCategory;
    tags?: string[];
    images?: { url: string; alt: string; sortOrder?: number }[];
    variants?: { size: Size; color: string; colorHex: string; stock: number; sku: string }[];
    isActive?: boolean;
  };

  const product = await prisma.$transaction(async (tx) => {
    const updated = await tx.product.update({
      where: { id },
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description,
        basePrice: body.basePrice,
        category: body.category,
        tags: body.tags,
        isActive: body.isActive
      }
    });

    if (body.images) {
      await tx.productImage.deleteMany({ where: { productId: id } });
      if (body.images.length > 0) {
        await tx.productImage.createMany({ data: body.images.map((image) => ({ ...image, productId: id })) });
      }
    }

    if (body.variants) {
      await tx.productVariant.deleteMany({ where: { productId: id } });
      if (body.variants.length > 0) {
        await tx.productVariant.createMany({ data: body.variants.map((variant) => ({ ...variant, productId: id })) });
      }
    }

    return tx.product.findUniqueOrThrow({ where: { id: updated.id }, include: { images: true, variants: true } });
  });
  res.json(product);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.validated?.params as { id: string };
  await prisma.product.update({ where: { id }, data: { isActive: false } });
  res.status(204).send();
});

export const updateVariantStock = asyncHandler(async (req, res) => {
  const { id, variantId } = req.validated?.params as { id: string; variantId: string };
  const { stock } = req.validated?.body as { stock: number };
  const existing = await prisma.productVariant.findFirst({ where: { id: variantId, productId: id } });
  if (!existing) throw notFound('Variant');
  const variant = await prisma.productVariant.update({
    where: { id: variantId },
    data: { stock }
  });
  res.json(variant);
});

export const listAdminProducts = asyncHandler(async (_req, res) => {
  const products = await prisma.product.findMany({
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: true,
      reviews: { select: { rating: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json({
    data: products.map((product) => ({
      ...product,
      basePrice: toNumber(product.basePrice),
      averageRating: averageRating(product.reviews),
      reviewCount: product.reviews.length
    }))
  });
});

export const getReviews = asyncHandler(async (req, res) => {
  const { id } = req.validated?.params as { id: string };
  const reviews = await prisma.review.findMany({
    where: { productId: id },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ data: reviews });
});

export const createReview = asyncHandler(async (req, res) => {
  const { id } = req.validated?.params as { id: string };
  const body = req.validated?.body as { rating: number; body: string };
  const review = await prisma.review.upsert({
    where: { userId_productId: { userId: req.user!.id, productId: id } },
    update: { rating: body.rating, body: body.body },
    create: { userId: req.user!.id, productId: id, rating: body.rating, body: body.body },
    include: { user: { select: { id: true, name: true } } }
  });
  res.status(201).json(review);
});

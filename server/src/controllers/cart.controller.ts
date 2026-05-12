import { prisma } from '../utils/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { addCartItem, getOrCreateCart, removeCartItem, updateCartItem } from '../services/cart.service';

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(prisma, req.user!.id);
  res.json(cart);
});

export const addItem = asyncHandler(async (req, res) => {
  const body = req.validated?.body as { variantId: string; quantity: number };
  const cart = await addCartItem(prisma, { userId: req.user!.id, variantId: body.variantId, quantity: body.quantity });
  res.status(201).json(cart);
});

export const patchItem = asyncHandler(async (req, res) => {
  const { id } = req.validated?.params as { id: string };
  const { quantity } = req.validated?.body as { quantity: number };
  const cart = await updateCartItem(prisma, { userId: req.user!.id, itemId: id, quantity });
  res.json(cart);
});

export const deleteItem = asyncHandler(async (req, res) => {
  const { id } = req.validated?.params as { id: string };
  const cart = await removeCartItem(prisma, { userId: req.user!.id, itemId: id });
  res.json(cart);
});


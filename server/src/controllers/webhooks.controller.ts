import type { Request } from 'express';
import Stripe from 'stripe';
import { env } from '../config/env';
import { prisma } from '../utils/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/errors';
import { handlePaidOrder } from '../services/checkout.service';

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

export const stripeWebhook = asyncHandler(async (req: Request, res) => {
  const signature = req.headers['stripe-signature'];
  if (!signature || typeof signature !== 'string') {
    throw new AppError(400, 'Missing Stripe signature', 'MISSING_STRIPE_SIGNATURE');
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch {
    throw new AppError(400, 'Invalid Stripe webhook signature', 'INVALID_STRIPE_SIGNATURE');
  }

  if (event.type === 'checkout.session.completed') {
    await handlePaidOrder(prisma, event.data.object as Stripe.Checkout.Session);
  }

  res.json({ received: true });
});

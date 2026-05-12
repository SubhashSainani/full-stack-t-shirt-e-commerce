import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { authRateLimit, globalRateLimit } from './middleware/rateLimit';
import { errorHandler, notFoundHandler } from './middleware/error';
import adminRoutes from './routes/admin.routes';
import authRoutes from './routes/auth.routes';
import cartRoutes from './routes/cart.routes';
import checkoutRoutes from './routes/checkout.routes';
import couponRoutes from './routes/coupon.routes';
import orderRoutes from './routes/order.routes';
import productRoutes from './routes/product.routes';
import { stripeWebhook } from './controllers/webhooks.controller';

export const createApp = () => {
  const app = express();

  app.post('/webhooks/stripe', express.raw({ type: 'application/json' }), stripeWebhook);

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true
    })
  );
  app.use(globalRateLimit);
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.use('/auth', authRateLimit, authRoutes);
  app.use('/products', productRoutes);
  app.use('/cart', cartRoutes);
  app.use('/orders', orderRoutes);
  app.use('/checkout', checkoutRoutes);
  app.use('/coupons', couponRoutes);
  app.use('/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};


import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().default('postgresql://tshirt_admin:tshirt_password@localhost:5432/tshirt_store?schema=public'),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  API_URL: z.string().url().default('http://localhost:4000'),
  JWT_ACCESS_SECRET: z.string().min(16).default('test-access-secret-change-me'),
  JWT_REFRESH_SECRET: z.string().min(16).default('test-refresh-secret-change-me'),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().default(30),
  COOKIE_DOMAIN: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().default('sk_test_replace_me'),
  STRIPE_WEBHOOK_SECRET: z.string().default('whsec_replace_me'),
  STRIPE_SUCCESS_URL: z.string().default('http://localhost:5173/order-confirmation?session_id={CHECKOUT_SESSION_ID}'),
  STRIPE_CANCEL_URL: z.string().default('http://localhost:5173/cart'),
  CLOUDINARY_CLOUD_NAME: z.string().default('replace_me'),
  CLOUDINARY_API_KEY: z.string().default('replace_me'),
  CLOUDINARY_API_SECRET: z.string().default('replace_me')
});

export const env = envSchema.parse(process.env);
export const isProduction = env.NODE_ENV === 'production';


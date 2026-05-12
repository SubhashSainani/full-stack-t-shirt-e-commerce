# ThreadLab T-Shirt E-Commerce

ThreadLab is a full-stack B2C t-shirt store with a React/Vite storefront, an Express 5 API, Prisma/PostgreSQL persistence, Stripe Checkout, Cloudinary uploads, server-side carts, reviews, coupons, and a role-gated admin dashboard.

## Prerequisites

- Node.js 20+
- Docker Desktop
- Stripe CLI for local webhook testing
- Cloudinary account for admin image uploads

## One-Command Local Setup

```bash
cp .env.example .env
docker compose up --build
```

The client runs at `http://localhost:5173` and the API runs at `http://localhost:4000`.

The API container runs `prisma migrate deploy` and `npm run seed` before starting the dev server. The seed creates 20 t-shirt products, variants across all sizes, coupons, two admins, and three customer accounts.

## Local Without Docker

```bash
npm install
npm install --workspace server
npm install --workspace client
npm run prisma:generate --workspace server
npm run migrate --workspace server
npm run seed --workspace server
npm run dev --workspace server
npm run dev --workspace client
```

Set `DATABASE_URL` to a PostgreSQL 16 database before running migrations outside Docker.

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Local Docker database credentials |
| `PORT` | API port, defaults to `4000` |
| `API_URL` | Public API URL |
| `CLIENT_URL` | Allowed CORS origin and frontend base URL |
| `JWT_ACCESS_SECRET` | Signing secret for access tokens |
| `JWT_REFRESH_SECRET` | Signing secret for refresh tokens |
| `ACCESS_TOKEN_TTL` | Access token lifetime, default `15m` |
| `REFRESH_TOKEN_TTL_DAYS` | Refresh cookie lifetime |
| `STRIPE_SECRET_KEY` | Stripe secret key for Checkout Sessions |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `STRIPE_SUCCESS_URL` | Checkout success redirect URL |
| `STRIPE_CANCEL_URL` | Checkout cancel redirect URL |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary upload credentials |
| `VITE_API_URL` | Frontend API base URL |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key for frontend integrations |

## Seeded Accounts

All seeded users use `Password123!`.

| Role | Email |
| --- | --- |
| Admin | `admin@threadlab.test` |
| Admin | `ops@threadlab.test` |
| Customer | `customer@threadlab.test` |
| Customer | `jamie@threadlab.test` |
| Customer | `taylor@threadlab.test` |

## API Reference

Auth:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`

Products and reviews:

- `GET /products?category=&size=&color=&minPrice=&maxPrice=&sort=&page=&limit=`
- `GET /products/:slug`
- `GET /products/:id/reviews`
- `POST /products/:id/reviews`

Cart and checkout:

- `GET /cart`
- `POST /cart/items`
- `PATCH /cart/items/:id`
- `DELETE /cart/items/:id`
- `POST /checkout`
- `POST /webhooks/stripe`

Orders:

- `GET /orders`
- `GET /orders/:id`

Coupons:

- `POST /coupons/validate`

Admin:

- `GET /admin/dashboard`
- `GET /admin/products`
- `POST /admin/products`
- `PUT /admin/products/:id`
- `DELETE /admin/products/:id`
- `PATCH /admin/products/:id/variants/:variantId`
- `GET /admin/orders`
- `PATCH /admin/orders/:id/status`
- `GET /admin/coupons`
- `POST /admin/coupons`
- `PUT /admin/coupons/:id`
- `DELETE /admin/coupons/:id`
- `POST /admin/upload`

## Stripe Webhooks

After starting the API, forward local Stripe events:

```bash
stripe listen --forward-to localhost:4000/webhooks/stripe
```

Copy the generated signing secret to `STRIPE_WEBHOOK_SECRET`. Completed checkout sessions mark orders as `PAID`, decrement stock, clear the server-side cart, and increment coupon usage.

## Tests and Quality

```bash
npm run lint
npm test
npm run build
```

The server includes Jest/Supertest coverage for auth middleware and cart service stock/quantity behavior.

## Deployment

Frontend on Vercel:

1. Create a Vercel project from the `client` directory.
2. Set `VITE_API_URL` to the deployed Railway API URL.
3. Build command: `npm run build`; output directory: `dist`.

Backend on Railway:

1. Create a PostgreSQL 16 service and API service from the `server` directory.
2. Set all API environment variables from `.env.example`.
3. Run `npx prisma migrate deploy` during release.
4. Run `npm run seed` once for demo data.
5. Configure the Stripe webhook endpoint as `https://your-api.railway.app/webhooks/stripe`.


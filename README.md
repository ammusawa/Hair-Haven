## Hair Haven

Hair Haven is a digital storefront for hair-care products, built with **Next.js** (App Router), **React 19**, and **Tailwind CSS**. **All persistent shop data** (products, users, orders, favorites, testimonials, home hero media, and related records) is stored in **MySQL** via `DATABASE_URL`. Sessions remain JWT cookies; uploaded product images live under `public/uploads/`.

A **MySQL schema and seed scripts** create and populate the tables the app expects.

### Features

- **Storefront**: home hero (admin-configurable media), new arrivals, top products, customer testimonials, product grid with search and category filters.
- **Products**: listing page, product detail pages, **New!** view (10 most recently added products by creation date).
- **Navigation**: Hair Categories and Brands dropdowns; cart, orders, and account shortcuts.
- **Auth**: register, login, logout (JWT cookie via `jose`); admin login gated by `ADMIN_EMAILS`.
- **Cart and checkout**: client-side cart; checkout API creates orders and adjusts stock in the database.
- **Payments**: Paystack initialize, verify, and webhook routes.
- **Customer**: order history and order tracking UI.
- **Admin**: dashboard with tabbed sections, product CRUD, orders, testimonials, users, and home-hero image ordering.

## Getting started

### 1) Install dependencies

```bash
npm install
```

### 2) Environment variables

Create a `.env` file in the project root. Typical variables:

| Variable | Purpose |
|----------|---------|
| `AUTH_SECRET` | Secret for signing session JWTs (use a long random string in production). |
| `NEXT_PUBLIC_APP_URL` | Public base URL of the app (used by Paystack redirects), e.g. `http://localhost:3000`. |
| `ADMIN_EMAILS` | Optional comma-separated emails allowed through `/admin/login` when those accounts exist (used together with users whose role is `ADMIN`). |
| `PAYSTACK_SECRET_KEY` | Paystack secret for payments and webhooks. |
| `DATABASE_URL` | **Required** for the app to run (MySQL). Example: `mysql://root:password@127.0.0.1:3306/hair_haven`. Apply schema and seed before first use (see below). |

### 3) MySQL schema and seed

Create the database and tables, then load baseline data (for example XAMPP or any MySQL 8+ server):

```bash
npm run db    # applies db/schema.sql (creates database `hair_haven` and tables)
npm run seed  # truncates and inserts sample products, admin user, testimonials, hero rows
```

### 4) Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Paystack webhooks

Configure your Paystack dashboard to send charge events to:

`POST <your-public-app-url>/api/payments/paystack/webhook`

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js in development mode. |
| `npm run build` | Production build. |
| `npm run start` | Run the production server (after `build`). |
| `npm run lint` | Run ESLint. |
| `npm run db` | Apply `db/schema.sql` using `DATABASE_URL` (creates `hair_haven`, all tables; indexes and CHECK constraints — use **MySQL 8+**). |
| `npm run seed` | Seed MySQL after `db`: admin user, products, testimonials, hero media (requires `DATABASE_URL`). |

## Project layout (high level)

- `src/app/` — App Router pages and API routes (`/api/...`).
- `src/components/` — Header, footer, storefront, hero, product UI, modals.
- `src/lib/local-store.ts` — Data access layer for MySQL (products, users, orders, favorites, testimonials, hero media). Despite the name, nothing is read from JSON files at runtime.
- `src/lib/db.ts` — MySQL connection pool from `DATABASE_URL`.
- `src/lib/auth.ts` — Session helpers.
- `db/schema.sql` — MySQL schema for the live app (`User`, `Product`, `Order`, etc.).

## Suggested next steps

- Point uploads at cloud storage if you deploy to production.
- Harden secrets, HTTPS, and cookie settings for your hosting environment.
- Expand Paystack reconciliation and order email notifications as needed.

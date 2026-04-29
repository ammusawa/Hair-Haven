## Hair Haven

Hair Haven is a digital storefront for hair-care products, built with **Next.js** (App Router), **React 19**, and **Tailwind CSS**. The running app persists catalog data in **local JSON files** under `.local-store/` (for example `products.json`, `home-hero.json`). Users, sessions, orders, favorites, and testimonials are handled in memory for development-style deployments unless you extend the codebase to use an external database.

An optional **MySQL schema and seed scripts** are included if you want a matching relational database for backups, reporting, or future migration.

### Features

- **Storefront**: home hero (admin-configurable media), new arrivals, top products, customer testimonials, product grid with search and category filters.
- **Products**: listing page, product detail pages, **New!** view (10 most recently added products by creation date).
- **Navigation**: Hair Categories and Brands dropdowns; cart, orders, and account shortcuts.
- **Auth**: register, login, logout (JWT cookie via `jose`); admin login gated by `ADMIN_EMAILS`.
- **Cart and checkout**: client-side cart; checkout API creates orders and adjusts stock in the local store.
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
| `DATABASE_URL` | Only needed if you run **`npm run db`** / **`npm run seed`** (MySQL). Example: `mysql://root:password@127.0.0.1:3306/hair_haven`. |

### 3) Optional: MySQL schema and seed

If you use MySQL (for example XAMPP or a local server), you can create tables and load baseline data:

```bash
npm run db    # applies db/schema.sql (creates database `hair_haven` and tables)
npm run seed  # truncates and inserts sample products, admin user, testimonials, hero rows
```

The live Next.js app does **not** read from MySQL by default; it uses the local store. Wire your routes to MySQL only if you implement that layer.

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
- `src/lib/local-store.ts` — Product file IO, in-memory users/orders/favorites/testimonials, hero defaults.
- `src/lib/auth.ts` — Session helpers.
- `db/schema.sql` — MySQL schema aligned with `local-store` entities (`User`, `Product`, `Order`, `OrderItem`, `Favorite`, `Testimonial`, `HomeHeroMedia`).

## Suggested next steps

- Point uploads and catalog at cloud storage and a real database if you deploy to production.
- Harden secrets, HTTPS, and cookie settings for your hosting environment.
- Expand Paystack reconciliation and order email notifications as needed.

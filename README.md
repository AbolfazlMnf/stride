# STRIDE

A sneaker storefront and admin studio built with Next.js App Router, Tailwind CSS, Auth.js, and Neon PostgreSQL.

## Local setup

Use Node.js 24.x and npm 10+. Run `npm ci` and `npm run dev` to start the storefront at [localhost:3000](http://localhost:3000).

## Vercel production setup

Import this repository using the Next.js framework preset, Node.js 24.x, and the repository root directory. The checked-in Vercel configuration runs `npm ci` and `npm run vercel-build`. Install development dependencies during builds so the Prisma CLI and TypeScript are available.

Set these environment variables in the Vercel project settings. Scope Production credentials to Production and use a separate Neon branch, Blob store, and Auth.js secret for Preview.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Neon pooled PostgreSQL URL for application requests, with the provider TLS parameters |
| `DIRECT_URL` | Direct URL for the same Neon branch and database, used by Prisma 7 migrations |
| `AUTH_SECRET` | Random secret of at least 32 characters generated with `npx auth secret` |
| `BLOB_READ_WRITE_TOKEN` | Token from a public Vercel Blob store connected to the target environment |
| `SITE_URL` | Canonical HTTPS production origin, such as `https://your-domain.com` |
| `AUTH_URL` | Optional override for Auth.js origin detection. Vercel supplies trusted host information automatically |

Keep secrets in local ignored `.env` files and Vercel environment settings. Database and Blob credentials must remain server-only. `SITE_URL` is used for metadata and sitemap URLs. Preview deployments receive noindex metadata and a robots exclusion.

### Migration workflow

Create migrations on the development database with `npm run db:migrate`, review the SQL, and commit the migration directory. The Vercel build validates required environment variables, runs `prisma migrate deploy` through `DIRECT_URL`, then generates Prisma Client and builds Next.js. A failed migration stops the build. Use additive migrations that remain compatible with the currently running application because the database changes before the new deployment becomes active.

Preview builds run the same migration workflow against their dedicated database branch. Verify environment scoping before initiating a deployment. Seeding is an explicit development operation via `npm run db:seed`. For a failed migration, inspect the database and migration status before using Prisma migration resolution commands.

### Blob and authentication

Connect a public Vercel Blob store and scope its token to the intended deployment environment. Admin image uploads accept JPEG, PNG, and WebP files up to 4 MiB through an authenticated Route Handler. This fits below Vercel's 4.5 MB function request limit including multipart overhead. Upload errors are shown in the admin form.

Auth.js uses encrypted JWT session cookies and database-backed credentials. ADMIN permissions are checked from PostgreSQL for protected requests. Register the intended administrator account, then have an authorized database operator assign its role. Demo checkout records simulated paid orders. Password recovery and transactional email require additional services before offering those capabilities to customers.

### Release verification

Run `npm run lint`, `npm run typecheck`, and `npm run build` before initiating a Vercel deployment. After a separately authorized deployment, verify sign-in and sign-out over HTTPS, ADMIN access, image uploads, cart checkout, `/robots.txt`, and `/sitemap.xml`. Configure the production domain and environment values in Vercel before deploying.

For database and authentication development, copy `.env.example` to `.env`. Set `DATABASE_URL` to the pooled Neon URL and `DIRECT_URL` to the direct URL for the same development branch and database. Keep the TLS parameters supplied by Neon. Run `npm run db:deploy` to apply committed migrations, then `npm run db:seed` to insert the demo catalog and verify the pooled connection. The seed preserves existing catalog values and inventory. Use `npx auth secret` to generate `AUTH_SECRET`. For an external production host, set `AUTH_URL` to the canonical site origin. Set `BLOB_READ_WRITE_TOKEN` from a public Vercel Blob store for product images.

## Backend

Register with `POST /api/store/register` using `name`, `email`, and `password`. The Credentials provider uses Auth.js session cookies. Server-rendered forms can call `loginAction` and `logoutAction` from `src/app/actions/commerce.ts`. HTTP clients can use Auth.js at `/api/auth` for the CSRF token, credentials callback, session and sign-out. Registration always creates a customer. Provision administrators by setting the role of an approved account to `ADMIN` through a trusted database operator.

Routes below are relative to `/api/store`. Use JSON for mutations, including DELETE, and query parameters for GET. Successful responses wrap their payload as `{ data }`. Server Actions can call the same operations via `runCommerceAction`.

| Routes | Inputs |
| --- | --- |
| GET `categories`, `category` | Individual lookup uses `slug` |
| GET `products`, `admin/products` | Optional `q`, `category` slug, `size`, `color`, `inStock`, `minPrice`, `maxPrice`, `sort`, `page`, `pageSize` |
| GET `product`, `admin/product` | `slug` |
| POST, PATCH, DELETE `admin/categories`, `admin/products`, `admin/variants` | Create fields are in the catalog schemas. Updates use `{ id, data }`. Deletes use `{ id }` |
| POST, DELETE `admin/images` | Upload multipart `productId`, `alt`, `position`, and `file` (JPEG, PNG, or WebP up to 4 MiB). DELETE removes the catalog image record by `id` |
| GET `cart`, PUT and DELETE `cart/items` | Mutations take `variantId`. PUT sets `quantity` |
| GET, PUT, DELETE `wishlist` | GET accepts pagination. Mutations take `productId` |
| GET, POST, PATCH, DELETE `addresses` | Create uses address fields. Update takes `{ id, data }`. Delete takes `{ id }` |
| POST `checkout` | `addressId` for an address owned by the signed-in customer |
| GET `orders`, `admin/orders` | Pagination plus optional `status` for administrators |
| GET `order`, `admin/order`, PATCH `admin/orders` | Detail takes `id`. Status update takes `{ id, status }` |
| GET `admin/dashboard` | Customer, catalog, stock and order counts plus simulated sales totals grouped by currency |

Demo checkout records a simulated paid order and applies zero shipping, tax, and discounts. The transaction reserves stock, snapshots item prices and the shipping address, and clears the cart. Cancellation before shipment restores stock. Refund status represents a simulated refund and leaves fulfillment inventory unchanged.

## Project scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Generate Prisma Client and start Next.js development mode |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate Prisma Client and Next.js route types, then check TypeScript |
| `npm run build` | Generate Prisma Client and build for production |
| `npm start` | Serve the production build |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:validate` | Validate the Prisma schema |
| `npm run db:migrate` | Apply and create development migrations |
| `npm run db:deploy` | Apply committed migrations in deployment |
| `npm run db:seed` | Insert the demo catalog and verify pooled database connectivity |
| `npm run db:studio` | Open Prisma Studio |

See [AGENTS.md](./AGENTS.md) for the architecture and implementation rules.

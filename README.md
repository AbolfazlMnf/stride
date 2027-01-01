# STRIDE

An e-commerce project scaffold built with Next.js App Router, Tailwind CSS, shadcn/ui, and PostgreSQL.

## Local setup

Use Node.js 22.12+ and npm 10+. Run `npm ci` and `npm run dev` to start the placeholder at [localhost:3000](http://localhost:3000).

For database and authentication development, copy `.env.example` to `.env`. Set `DATABASE_URL` to the pooled Neon URL and `DIRECT_URL` to the direct URL for the same development branch and database. Keep the TLS parameters supplied by Neon. Run `npm run db:deploy` to apply committed migrations, then `npm run db:seed` to insert the demo catalog and verify the pooled connection. The seed preserves existing catalog values and inventory. Use `npx auth secret` to generate `AUTH_SECRET`. Select an Auth.js provider when implementing sign-in. Set `BLOB_READ_WRITE_TOKEN` from a Vercel Blob store when adding storage operations.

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

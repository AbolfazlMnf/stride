# STRIDE

STRIDE uses Next.js App Router, strict TypeScript, and npm. The scaffold includes the Auth.js integration and its persistence schema. Add commerce features only when requested.

## Architecture

| Location | Responsibility |
| --- | --- |
| `src/app/` | Routes, layouts, route handlers, and action entry points |
| `src/components/ui/` | Shared shadcn/ui primitives styled by Tailwind |
| `src/components/` | Shared presentation components |
| `src/modules/<domain>/` | Domain modules, added when needed |
| `src/server/` | Server-only infrastructure, including Prisma, Auth.js, and environment validation |
| `src/lib/` | Shared, environment-independent utilities |
| `prisma/` | PostgreSQL schema and migrations |

Within a domain module, put UI in `components/`, business use cases in `services/`, and database or storage access in `repositories/`. Create these subdirectories as the module needs them. Request entry points validate inputs and invoke services. Services enforce authorization and business rules and call repositories for persistence. Repositories own queries and map persistence records to values safe to return across the module boundary.

## Implementation rules

- Prefer Server Components. Use Client Components for browser APIs, state, and interactions. Use Motion for animation with reduced-motion support and Lucide for icons.
- Use shared shadcn/ui primitives and theme tokens. Keep domain-specific UI with its module.
- Validate untrusted inputs with Zod at route and action boundaries. Check authorization on the server before protected reads and writes.
- Keep Prisma, Vercel Blob write credentials, and other secrets in server-only modules. Give Client Components serializable data with only the fields they need.
- Use the shared Prisma client and keep transactions around operations that must succeed together. Commit Prisma migrations with schema changes. Regenerate the client with `npm run db:generate`.
- Store money in integer minor units with a currency code. Snapshot order item prices and shipping details at checkout. Adjust stock and create orders in one transaction.
- Keep TypeScript strict. Commit the npm lockfile with dependency changes and update `.env.example` when adding configuration.
- Run `npm run lint`, `npm run typecheck`, and `npm run build` before delivery.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

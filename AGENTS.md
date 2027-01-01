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

# Atithi

Atithi is a hospitality exchange platform designed to help travelers discover welcoming hosts and experience destinations through genuine human connection. This repository currently contains **Phase 1: Foundation** only.

## Phase 1 includes

- Next.js 15 App Router with strict TypeScript
- Tailwind CSS 4 and shadcn/ui-compatible component configuration
- Responsive landing shell with navbar, footer, mobile navigation, loading, and not-found states
- Light/dark/system theme support
- TanStack Query application provider
- Zod-validated environment configuration
- Security headers and production metadata
- Open Graph, Twitter, canonical, robots, and sitemap metadata
- Modular project folders prepared for later phases

Authentication, Prisma, listings, booking, messaging, maps, uploads, and admin features intentionally belong to later phases and are not implemented here.

## Requirements

- Node.js 20 or newer
- npm 10 or newer

## Setup

```bash
npm install
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Validation

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

## Environment

| Variable               | Required           | Description                                |
| ---------------------- | ------------------ | ------------------------------------------ |
| `NEXT_PUBLIC_APP_URL`  | Yes in production  | Canonical public URL used for SEO metadata |
| `NEXT_PUBLIC_APP_NAME` | No                 | Public product name; defaults to `Atithi`  |
| `NODE_ENV`             | Managed by Next.js | Runtime environment                        |

Do not commit real secrets. Future phase-specific variables must be added to both the environment schema and `.env.example`.

## Architecture

- `app/` — routes, layouts, metadata, and presentation entry points
- `components/` — reusable application and shadcn-style UI components
- `features/` — isolated business capabilities introduced phase by phase
- `hooks/` — reusable client hooks
- `lib/` — shared configuration and pure utilities
- `services/` — application-level service adapters
- `types/` — shared TypeScript contracts
- `uploads/` — local upload target reserved for the storage phase

## Planned phases

The subsequent phases add the database, authentication, profiles, host listings, search and maps, booking, real-time messaging, notifications, reviews, administration, hardening, optimization, tests, and deployment. Each phase must compile and pass validation before the next begins.

# Atithi

Atithi is a hospitality exchange platform for travelers and hosts. Phase 2 provides the PostgreSQL and Prisma database foundation on top of the Phase 1 Next.js application.

## Requirements

- Node.js 20.19+, 22.13+, or 24+ (Prisma supports Node 20.19+, while one ESLint dependency also requires Node 22.13+ on the Node 22 line)
- npm 10+
- PostgreSQL 14+

## Local setup

Create a local database in `psql` or a PostgreSQL administration tool:

```sql
CREATE DATABASE atithi;
```

Then install dependencies and create the local environment file:

```powershell
npm install
Copy-Item .env.example .env.local
```

Set credentials appropriate for your local PostgreSQL instance. The example development values are:

```env
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Atithi
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/atithi
DIRECT_URL=postgresql://postgres:postgres@localhost:5432/atithi
```

`DATABASE_URL` is used by the application runtime; `DIRECT_URL` is used by Prisma CLI migrations. Prisma's configuration loads the same Next.js environment-file precedence, including `.env.local`. Both variables are server-only and must never be prefixed with `NEXT_PUBLIC_` or committed with real credentials.

## Database commands

```bash
npm run db:validate
npm run db:generate
npm run db:migrate -- --name descriptive_change
npm run db:seed
npm run db:studio
```

For first-time setup, `npm run db:migrate` applies the checked-in initial migration. The seed is deterministic and safe to rerun: it upserts one admin, three travelers, three hosts, profiles from Nepalese locations, six listings, and related example records. `npm run db:reset` is destructive and should only be used against a disposable local database.

When changing the schema, edit `prisma/schema.prisma`, run `npm run db:migrate -- --name <change>`, inspect the SQL, regenerate the client, and commit both schema and migration. Prisma Studio opens a local data browser with `npm run db:studio`.

## Application

```bash
npm run dev
```

Open `http://localhost:3000`. `GET /api/health` performs `SELECT 1` and returns application/database status plus an ISO timestamp. A database failure returns HTTP 503 without exposing connection details.

## Validation

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

## Troubleshooting PostgreSQL

- `P1001` or a schema-engine connection error: start PostgreSQL and confirm the host and port (normally `localhost:5432`).
- Authentication failure: update both database URLs with the correct username/password; URL-encode reserved characters.
- Database missing: run `CREATE DATABASE atithi;` as a PostgreSQL role allowed to create databases.
- Migration permission failure: use a development role allowed to create/alter tables and schemas.
- Health endpoint returns 503: verify `.env.local`, restart Next.js after environment changes, and run `npm run db:migrate`.

## Phase 2 status and limitations

Phase 2 includes a normalized Prisma schema, initial migration, deterministic seed, Prisma client singleton, environment isolation, database utilities, health endpoint, and design documentation. See [docs/database-design.md](docs/database-design.md) for constraints, privacy, indexing, and deletion choices.

Authentication, password hashing, OAuth, registration/login UI, authorization, booking workflows and overlap locking, messaging APIs and real-time delivery, uploads, maps/PostGIS, moderation workflows, and all Phase 3+ features are intentionally not implemented.

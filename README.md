# NestJS Starter

A minimal NestJS starter with TypeScript, Drizzle ORM, MySQL, Zod request validation via `nestjs-zod`, Redis caching, JWT authentication, Winston logging, and Vitest.

## Setup

Create an empty MySQL database, then configure `DATABASE_URL`, `REDIS_URL`, and `JWT_SECRET` in `.env` before running the migration.

```bash
pnpm install
cp .env.example .env
# Edit .env with your local settings.
pnpm db:migrate
```

The app and Drizzle CLI both load `.env.local` before `.env`. Environment variables from the shell take precedence. Setup requires running MySQL and Redis instances.

## Development

```bash
pnpm dev
```

The app runs at `http://localhost:3001`.

## Scripts

```bash
pnpm dev                          # start the dev server (watch mode)
pnpm build                        # build for production
pnpm start                        # start the app
pnpm start:debug                  # start in debug mode
pnpm start:prod                   # run the production build
pnpm lint                         # run oxlint
pnpm test                         # run tests
pnpm test:watch                   # run tests in watch mode
pnpm db:generate --name add-users # generate SQL from schema changes
pnpm db:migrate                   # apply pending SQL migrations
pnpm db:check                     # check migration history for conflicts
pnpm db:push                      # sync schema directly (throwaway local DBs only)
pnpm db:studio                    # open Drizzle Studio
```

## Notes

- Config loading and env validation live in `src/config`.
- Shared middleware, guards, filters, interceptors, and the logger live in `src/common`.
- Feature modules live in `src/modules` (auth, user).
- Drizzle schemas live in `src/database/schema`. After editing a schema, generate and review the SQL in `src/database/migrations`, then apply it with `pnpm db:migrate`. Keep the SQL and generated metadata in version control. Migrations do not run on application startup.
- All responses use a unified body: `{ code, message, data, timestamp, path }`. `code` is `0` on success; on error it carries a business code from `src/common/constants/error-codes.ts`. HTTP status codes remain standard.
- Tests are picked up from `**/*.spec.ts`.

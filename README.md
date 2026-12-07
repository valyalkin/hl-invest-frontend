# hl-invest-frontend

The HL Invest web app: Next.js 16 (App Router, Cache Components), React 19 and Tailwind 4, with
sign-in through Auth0. It renders the UI and calls hl-invest-backend from the server only. The
Auth0 session lives in an encrypted HttpOnly cookie, and no token ever reaches the browser.

Specs: [hl-investment-opportunity-spec](https://github.com/valyalkin/hl-investment-opportunity-spec),
feature `001-platform-foundation` (contract: `contracts/web-routes.md`).

| Path                  | Access    | What                                                               |
| --------------------- | --------- | ------------------------------------------------------------------ |
| `/`                   | public    | Landing page with **Sign in**, or **Open the app** when signed in  |
| `/home`               | signed in | Greeting, email, avatar and base currency (`PUT /api/v1/users/me`) |
| `/data-status`        | signed in | Each worker job's state and its 20 latest runs                     |
| `/healthz`, `/readyz` | probes    | `200 {"status":"UP"}`                                              |

## Prerequisites

- Node 22 and pnpm 10 (`corepack enable`).
- hl-invest-backend running locally: `./gradlew bootRun --args='--spring.profiles.active=local'`
  in `../hl-invest-backend` (port 8080).
- An Auth0 dev tenant with a Regular Web Application. Its callback is
  `http://localhost:3000/auth/callback` and its allowed logout URL is `http://localhost:3000`. It
  also needs the HL Invest API, whose audience must equal the backend's `INVEST_AUTH_AUDIENCE`.

## Run it

```sh
cp .env.example .env.local
# edit .env.local, then generate the session key:
echo "AUTH0_SECRET=$(openssl rand -hex 32)" >> .env.local
pnpm install
pnpm dev                       # http://localhost:3000
```

Every variable is validated at startup (`app/lib/env.ts`). A missing one stops the server and
names the variable, never its value. There are no `NEXT_PUBLIC_*` variables.

## API types

`app/lib/api-schema.d.ts` is generated from the backend's OpenAPI document. It is never written
by hand:

```sh
cp ../hl-invest-backend/contracts/api.yaml contracts/api.yaml
pnpm generate:api
```

CI fails when the committed file differs from what `pnpm generate:api` produces.

## Gates

```sh
pnpm typecheck && pnpm lint && pnpm test    # every change
pnpm build                                  # structural changes
```

## End-to-end tests

`pnpm e2e` builds the app, starts it with `pnpm start`, and runs Playwright against it. Specs that
need a signed-in user skip unless `E2E_USERNAME` and `E2E_PASSWORD` are set; use a user in the
Auth0 dev tenant.

The Data status spec writes job rows into the backend's compose Postgres with
`docker compose exec postgres psql`, then empties `job_runs` again. It looks for the backend in
`BACKEND_DIR`, which defaults to `../hl-invest-backend`, so the backend has to be running with its
local profile.

The backend-down case in `failures.spec.ts` needs a second server whose `API_BASE_URL` points at a
closed port. Put its origin in `E2E_DOWN_BASE_URL`, and add it to the tenant's callback URLs.

## Container

`Dockerfile` builds Next's standalone output on `node:22-alpine`, pinned by version and digest.
It runs as uid 10001 on port 8080 with a read-only root filesystem. The writable dirs are `/tmp`
and `/app/.next/cache`.

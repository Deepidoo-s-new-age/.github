# Service skeleton

Frozen on 9 Dec 2026, revised the same day. This file is the standard.
`/new-module`, `/design-module`, `/update-module-contract`, `/review-module`,
`/wire-module-cicd`, `/add-compose-service`, `/propose-pr`, `/pr-automation`,
`/setup-local`, `/new-project`, `/develop-feature`, and `/fix-issue` carry
the same decisions. If a skill disagrees with this file, this file wins and
the skill is updated in the same change. A skill that is not in the repo yet
does not waive this file. `/new-module` and `/wire-module-cicd` stop when the
tree or the pins disagree with this file. The exception table below is the
only waiver.

## Folders

A deployable service has exactly two code roots:

```text
{service}/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── clients/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/
│   ├── alembic/
│   ├── Dockerfile
│   ├── pyproject.toml
│   └── uv.lock
└── frontend/          # omit when the service has no UI
    └── src/
        ├── layouts/AppShell.vue
        ├── views/HomeView.vue
        ├── assets/theme.css
        ├── api/
        └── router/
```

`frontend-web/` is not a folder name. `src/<service>/` is not a service
layout. `platform-api` lives under `backend/` the same way. `scheduler`
lives under `backend/` and `frontend/` the same way.

## Request path

Every route handler calls `app/services`. It does not call a repository,
and it does not call another module. This holds when the handler only
reads its own schema.

`app/services` calls `app/repositories` for owned rows and `app/clients`
for another module. A client calls that module's HTTP API under `/api/v1`,
as in the HTTP section below. The service applies filters from that
response, loads its own rows, and returns the merged result to the handler.
SQL stays in the repository. A handler may receive a database session
through `Depends` and pass it to the service.

`GET /api/v1/health` stays in the handler. It does not read the database.

Libraries are not services. `deepidoo-contracts` and `deepilot` stay
`src/<package>`. `deesplay` stays `packages/deesplay`.

`design_mode` is explicit: `null` or `frontend_only`.

Helm, charts, and Compose live in `helm-charts`.

## HTTP

`current_state.backend.route_prefix` is `/api/v1`. Every business router is
mounted under that prefix. The liveness route is `GET /api/v1/health`.
The CI probe default is `GET /api/v1/health`. Helm HTTP probes use that
path.

The architecture check joins `route_prefix` to each `route_groups[].prefix`.
A group written `prefix: /health` is therefore `/api/v1/health`.

A call from one New Age service to another uses the callee's `route_prefix`.
platform-api, auth-service, scheduler, and every business module publish
under `/api/v1`. The configured base URL is the origin only
(`http://platform-api-backend:8000`, `http://auth-service-backend:8000`).
The client appends `/api/v1` and the resource path, and it uses the HTTP
method on that route. Both come from the callee's routers or OpenAPI. A
catalogue read is `GET {PLATFORM_API_BASE_URL}/api/v1/contents/music`.

`docs/module.yaml` `downstream` lists that same path
(`platform-api:/api/v1/contents/music`).

Legacy webapp routes (`/oauth`, `/api/v4`) keep their own paths. They are
not New Age service routes.

## Pins

| What | Value |
|---|---|
| Python | `>=3.12` |
| Build | hatchling |
| FastAPI | `>=0.141.1` |
| Alembic | `>=1.20`, directory `alembic/` |
| SQLAlchemy | `>=2.0.51` |
| asyncpg | `>=0.31.0` when the service uses async Postgres |
| Redis | `>=8.0.1` in every repo that depends on Redis |
| uvicorn | `>=0.30` |
| pytest | `>=9` and pytest-asyncio `>=0.24` |
| ruff | `>=0.15`, line-length 100, select `E,F,I,UP,B,SIM`, target `py312` |
| deepidoo-contracts | git tag `v0.5.0`, extra `auth,fastapi,httpx` when the service needs them |
| deepilot | git tag `v0.2.0` |
| Deesplay | `@deepidoo-s-new-age/deesplay` version `1.2.1` |
| vue | `^3.5.42` |
| vue-router | `^5.0.4` |
| pinia | `^3.0.4` |
| vuetify | `^3.11.8` |
| vite | `^8.4.2` |
| typescript | `~6.0.2` |
| Node | `>=22` on every Vue app and every TypeScript package |
| Package manager | npm. One `package-lock.json`. No Yarn, no pnpm |
| CI | every service caller pins `ci-v1.0.28` |

`frontend_working_directory`, `frontend_context`, and `telemetry_path` are
workflow defaults (`frontend`, `/api/v1/health`). Callers do not set them.
Service callers pin `ci-v1.0.28`, the tag that carries these defaults.
Create that tag from `ci-workflows` `main` before merging a caller.

An app `package.json` lists what the app imports. It does not copy
Deesplay's own dependency list (FullCalendar, TipTap, Maps, pdfjs).

## UI

Deesplay is the only design system. Install
`@deepidoo-s-new-age/deesplay@1.2.1` from GitHub Packages
(`frontend_clone_deesplay: false`, `frontend_mount_secret: true`). No
`file:` link and no Git commit pin.

`AppShell.vue` is the local frame (sidebar, wordmark, navigation, account).
`App.vue` wraps `<router-view>` in it. Login stays outside when the route
is `bare`. The home stage lives in `HomeView.vue`, inside the shell slot.

Every Vue app imports `@deepidoo-s-new-age/deesplay/styles/globals.scss` and
calls `setupDeesplay` from `@deepidoo-s-new-age/deesplay/plugins`. That installs
Chart.js, dayjs, vue-i18n, and Vuetify. Pass locale and message catalogs in
the options. Depending on the package does not register those plugins by itself.

Vite loads `deesplay()` from `@deepidoo-s-new-age/deesplay/vite` after the Vue
plugin, and points `vite-plugin-vuetify` at `styles/settings.scss`. Templates
use `<Deepi*>` with no per-file import. The plugin writes `components.d.ts`,
which stays gitignored.

TanStack Query is required on a new module UI. Do not add it to a service
that does not already use it.

## Names

TypeScript and Vue identifiers are camelCase. Python identifiers are
snake_case. JSON DTO fields are snake_case. The Vue app maps those fields
into camelCase classes at the API boundary and does not read snake_case
fields from templates. Property names are American English. User-facing
copy lives in vue-i18n catalogs and may be French.

## Linters

Python uses the ruff block above, in every Python repo, including
libraries. FastAPI `Query` and `Depends` in signatures are ignored with a
per-file `B008` ignore on `app/api/**/*.py`, not a global ignore.

TypeScript and Vue use one ESLint flat config, the Deesplay rule set
(single quotes, semicolons, `curly: all`, `vue/multi-word-component-names`
off). The canonical file is
`.github/.cursor/eslint/eslint.config.ts`. A repo adds a `lint` script
that runs it. CI runs `lint` when that script exists, so the script lands
only once `eslint` exits 0.

## Allowed exceptions

| Repo | What stays |
|---|---|
| messaging | History stays in DuckDB. Routes still use `/api/v1`. |
| deepipush | `@vtmn-play` (Vitamin) stays, because this module is built for Decathlon. Every other frontend is Deesplay only. |
| Libraries | `src/<package>` or `packages/deesplay`. They have no `backend/` or `frontend/`. |

auth-service is a service: `backend/` and `frontend/`, routes under
`/api/v1`, Deesplay from the registry. Its admin UI is not the orange
module stage. The folder names are still `backend` and `frontend`.

## Not part of this standard

Moving messaging history from DuckDB to TimescaleDB. Adding TanStack Query
to services that do not use it yet. Cutting a new `ci-workflows` tag so the
reusable-workflow default directory becomes `frontend`.

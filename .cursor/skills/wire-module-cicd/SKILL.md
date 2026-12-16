---
name: wire-module-cicd
description: >-
  Wire a New Age module or FastAPI service into shared CI/CD: ci-workflows
  callers, deepilot telemetry, GHCR images, promote to helm-charts, Argo CD
  apps, previews, Grafana/Prometheus probes, and local Compose. Uses auth-service
  as the reference implementation. new-module runs the caller phases during
  module creation. Invoke /wire-module-cicd directly when migrating legacy CI
  or when adding Helm, previews, and probes to an existing repo.
disable-model-invocation: true
---

# Wire module CI/CD (New Age)

Bring a **service repository** up to the same CI/CD bar as **`auth-service`**
(reference) and **`platform-api`** (API-only variant). This skill does **not**
scaffold business logic. **`new-module`** runs phases 0–6 and the module
preview caller while it creates the repo. Run this skill directly when the
repo already exists, when migrating legacy CI, or for Helm, Argo, and probes.
Run **`design-module`** first when the goal is UI only.

## Frozen skeleton (2026-12-09)

Services follow [docs/MODULE-SKELETON.md](../../../docs/MODULE-SKELETON.md). Stop before the pull request if the tree or the pins disagree with that file. The exception table in the skeleton is the only waiver. Do not leave singular layer names, a `migrations/` directory, `frontend-web/`, a `file:` Deesplay link on a business module, or a probe other than `GET /api/v1/health`.

- Code roots are `backend/` and `frontend/`. Plural layers under `backend/app` (`api`, `clients`, `core`, `db`, `models`, `repositories`, `schemas`, `services`) and `backend/alembic/`. `frontend_working_directory` and `frontend_context` default to `frontend`. Do not set them on the caller.
- `deepidoo-contracts` git tag **v0.5.0**. `deepilot` git tag **v0.2.0**. `@deepidoo-s-new-age/deesplay@1.2.1` from GitHub Packages (`frontend_clone_deesplay: false`, `frontend_mount_secret: true`).
- `route_prefix` is `/api/v1`. `telemetry_path` defaults to `/api/v1/health`. Do not set it on the caller.
- Calls to platform-api, auth-service, scheduler, or another module use that service's `/api/v1` prefix. `PLATFORM_API_BASE_URL` and `AUTH_SERVICE_URL` are origins. Copy the path and the HTTP method from the callee's routers or OpenAPI. A catalogue read is `GET {PLATFORM_API_BASE_URL}/api/v1/contents/music`. `downstream` in `docs/module.yaml` uses that same path.
- Service and preview callers pin `ci-v1.0.28`. Library workflows that did not change inputs may stay on `ci-v1.0.25` until their next edit.
- Redis `>=8.0.1`. FastAPI `>=0.141.1`. Alembic `>=1.20`. SQLAlchemy `>=2.0.51`. uvicorn `>=0.30`. pytest `>=9` and pytest-asyncio `>=0.24`. Build is hatchling. Ruff select is `E,F,I,UP,B,SIM`, with `B008` ignored only on `app/api/**/*.py`.
- Vue `^3.5.42`, vue-router `^5.0.4`, pinia `^3.0.4`, vuetify `^3.11.8`, vite `^8.4.2`, typescript `~6.0.2`. npm, one `package-lock.json`, Node `>=22`. The shell is `src/layouts/AppShell.vue`. The home view is `src/views/HomeView.vue`. The entry calls `setupDeesplay` and Vite loads `deesplay()`.

**Living docs:** [plans/CICD-PROGRESS.md](../../plans/CICD-PROGRESS.md),
[ci-workflows/README.md](https://github.com/Deepidoo-s-new-age/ci-workflows/blob/main/README.md),
[helm-charts/docs/deploying.md](https://github.com/Deepidoo-s-new-age/helm-charts/blob/main/docs/deploying.md).

**File-by-file map:** [reference.md](reference.md).

## Choose a profile

| Profile | Reference | When |
|---|---|---|
| **A — API + admin UI** | `auth-service` | FastAPI under `backend/` + Vue admin under `frontend/`, two GHCR images, dual promote |
| **B — API only** | `platform-api` | Single FastAPI tree (`backend/` or repo root), one image, single promote |
| **C — Business module** | A or B + `docs/module.yaml` | Same CI as A/B; Helm names follow `<module-id>-backend` / optional `frontend` |

Previews use **`ci-workflows` `preview.yml`** (pin **`ci-v1.0.28`**). Promote is an input of **`service.yml`** (`promote_service_id`, optional `sync_companions`), not a script copied into the service repo. Copy `ci-workflows/examples/service.yml` and `examples/preview-service.yml`.

## Hard rules

1. Organization **`Deepidoo-s-new-age`** only — reusable workflows refuse other owners.
2. Pin the latest `ci-workflows` tag on every reusable workflow this caller uses. Never `@main`. That tag's defaults are `frontend` and `/api/v1/health`. A caller does not repeat `frontend_working_directory`, `frontend_context`, or `telemetry_path`. The tag is created on `ci-workflows` `main` with **Actions → Tag ci release**. A caller that names the tag fails until the tag exists. `ci-v1.0.25` still has the previous defaults.
3. **`deepilot`** git tag **`v0.2.0`** in `[project].dependencies`, not dev-only. `0.1.6` crashes when `httpx` is absent. CI runs `python -m deepilot.probe`.
4. **`deepidoo-contracts`** git tag **`v0.5.0`** (the tag `auth-service` and `platform-api` pin). Do not copy `v0.3.0`, `v0.2.0`, or `v0.1.0` from older notes.
5. **`docs/module.yaml`** filled for business modules; architecture job compares routes. If `design_mode: frontend_only`, stop. Do not add backend, images, or Helm until the user clears that flag.
6. **No secrets in git** — inert placeholders in values; real JWT via `runtime-env` in prod.
7. **Deployments only in `helm-charts`** — service repos push images + open digest PRs, never `kubectl`. Delete a repo-local `docker-compose.yml` and any Helm chart inside the module repo once `helm-charts` owns them (`local/` for Docker Compose, `environments/` for the cluster).
8. Ask the user to create both module repository secrets in phase 0 (`SCHEMAS_READ_TOKEN`, `HELM_CHARTS_TOKEN`). Do not create the tokens, and do not put token values in git. Link the GHCR package to the repository so `packages: write` can push.
9. The service caller has one job, **`ci`**, calling `service.yml` and passing `SCHEMAS_READ_TOKEN`, `SONAR_TOKEN`, and `HELM_CHARTS_TOKEN` by name. Semgrep blocks `secrets: inherit`. Do not copy image jobs or the promote script into the service repo. `service.yml` reads the image digests. The preview caller job id stays **`preview`**.
10. Helm values use an **image digest**. `image.yml` also pushes `:latest`; nothing in values may reference it.
11. **One process per Deployment.** A Celery worker is not the API chart. Scheduler charts stay out of scope (RULE-GLOBAL-SCHEDULER).
12. Do not add this image to `tools/sync_companion_digests.py` `PAIRS` unless other previews run it as a companion. A missing companion file makes every auth and platform promote fail.
13. Read workflows and charts from a current `main` checkout, as a sibling of the service repo. Clone when the directory is missing; otherwise `git checkout main` and `git pull` before use. Stop if that checkout would discard uncommitted work.
    - **`ci-workflows`** — `https://github.com/Deepidoo-s-new-age/ci-workflows.git`, before reading `README.md`, `examples/`, or a reusable workflow.
    - **`helm-charts`** — `https://github.com/Deepidoo-s-new-age/helm-charts.git`, before creating or editing a chart, values file, helmfile release, or Argo app.
14. Do not set `sonar: true` unless `sonar-project.properties` is at the repository root in that same commit. Copying the flag from another service does not create the file. The scan runs `test -f sonar-project.properties` at the root and fails the job when the file is absent. Write the file in that commit, or leave `sonar` unset.
15. Inside one Application the order is fixed: migrate hook wave **1**, seed hook wave **2**, then every workload wave **3** (backend, worker, frontend). `charts/job` defaults are 1 and 2. `charts/backend` and `charts/frontend` default `argocdSyncWave` to `"3"`. Repeat those three numbers in preview, preproduction, and production. Do not put the Deployment on wave 0, 1, or 2, and do not put seed on wave 3. A Deployment that is not after the hooks must be Ready before they run, so a missing schema crash-loops the pod and the migration never starts. Postgres and Redis stay wave 0 in their own charts.

## Existing repository

Do this before phase 1 when the repo already has code and is not on this plan:

1. Read `docs/module.yaml`. `design_mode: frontend_only` stops the rest of this skill.
2. Inventory and remove, in the same change, the old pipeline: extra workflows, a second image publisher, a repo `docker-compose.yml`, and in-repo Helm. Deploys stay in `helm-charts`.
3. Match the tree to the workflows and to MODULE-SKELETON.md. `image.yml` builds `<context>/Dockerfile` unless `dockerfile` is set, and that path must end with `Dockerfile`. UI is `frontend`. Leave `frontend_working_directory`, `frontend_context`, and `telemetry_path` unset so the workflow defaults apply. Rename `frontend-web/` to `frontend/` and singular packages to the plural layers in the same change.
4. BuildKit secret id must match the Dockerfile. On the service caller, `frontend_secret_id` defaults to `github_token` and `frontend_mount_secret` defaults to true. A business-module UI installs `@deepidoo-s-new-age/deesplay@1.2.1` from GitHub Packages: `frontend_clone_deesplay: false` and `frontend_mount_secret: true`. A `file:` dependency is the auth-service admin UI only. Do not copy the Trivy, syft, or cosign steps into the caller.
5. Bootstrap gates from the current tree, in order. Measure coverage and commit `coverage-baseline.txt` before `coverage_source`. Put every existing route in `docs/module.yaml` or `docs/architecture-baseline.txt` before the architecture job is required. Commit `docs/openapi.json` from the generator the architecture workflow runs. Fix `pip-audit` and Semgrep by bumping dependencies. Do not disable the security job. Add import-linter only when the boundaries already pass.
6. Wire runtime env the charts need: in-cluster URLs for auth-service and platform-api, JWT via `deepidoo-contracts`, the module Postgres schema, the Redis DB index, and `DEEPILOT_*`. Those URLs are origins. Every client path starts with `/api/v1` and matches the callee's route and method (`GET {PLATFORM_API_BASE_URL}/api/v1/contents/music`). `GET /api/v1/health` must answer without a database. Helm HTTP probes use that path. An empty digest must skip the release (same pattern as the frontend chart) so the first Argo sync is not a crash.
7. Copy migrate and seed blocks only when the image contains those commands.
8. A new preview needs the repo in `PREVIEW_REPOS`, the sweeper ConfigMap (re-embed `tools/preview_sweeper.py`), an ApplicationSet, and a quota check. Foundations at companion digests; this service at `head_sha`.
9. If the old caller has a sonar job, run `test -f sonar-project.properties` at the repository root before keeping `sonar: true`. Create that file in the same commit when it is missing. Do not enable the flag alone.
10. When writing Helm values, keep migrate at wave 1, seed at wave 2, and the workload at wave 3 in preview, preproduction, and production. Render the backend chart and the job chart and check the annotations before opening the pull request.

## Workflow

```
- [ ] 0 — Profile, names, and secrets
- [ ] 1 — Python / uv baseline (if API)
- [ ] 2 — deepilot + /health
- [ ] 3 — GitHub Actions callers (ci-workflows)
- [ ] 4 — Docker / GHCR
- [ ] 5 — Architecture, OpenAPI, coverage
- [ ] 6 — Optional Vue CI
- [ ] 7 — helm-charts (preprod + prod + helmfile)
- [ ] 8 — Observability (values + alerts + uptime probe)
- [ ] 9 — Preview (optional)
- [ ] 10 — Local stack (optional)
- [ ] 11 — Repo hygiene
- [ ] 12 — Verification
```

Do not merge Helm digest PRs or touch production without the user naming blast radius.

---

## Phase 0 — Profile, names, secrets

Collect and fix in the synthesis before editing:

| Field | Example (auth) | Notes |
|---|---|---|
| GitHub repo | `auth-service` | |
| Image base | `auth-service-backend` | GHCR: `ghcr.io/deepidoo-s-new-age/<name>` |
| `DEEPILOT_SERVICE_NAME` | `auth-service` | Matches Prometheus `service_name` |
| K8s release | `auth-service-backend` | `charts/backend` releaseName |
| Ingress host slug | `auth-service` | sslip.io pattern in values |
| DB schema | `auth` | Postgres + migrate job |

**Ask the user to create both Actions secrets** on the module repository (Settings → Secrets and variables → Actions → Repository secrets). Do this before editing workflows. Do not create the tokens, do not accept a pasted token value, and do not continue past this phase until the user confirms both secrets exist or says they will create them before the first CI run.

| Secret | Token | Permissions | Used by |
|---|---|---|---|
| `SCHEMAS_READ_TOKEN` | **Classic** PAT. A fine-grained token cannot read GitHub Packages. | `repo` and `read:packages`. No `write:packages`. `repo` is required to clone private git dependencies and is broader than those repos. | `contracts_read_token` and `packages_read_token`: clone `deepidoo-contracts`, `deepilot`, `.github`, and `deesplay`; BuildKit `github_token`; npm install of `@deepidoo-s-new-age/*`. `GITHUB_TOKEN` cannot replace it (`read_package` is denied). |
| `HELM_CHARTS_TOKEN` | **Fine-grained** PAT. Resource owner `Deepidoo-s-new-age`. Repository access: **only** `helm-charts`. | Contents read and write. Pull requests read and write. | Promote job only. The image still publishes when this secret is empty; the digest PR does not. |

The same token value may be stored on each module repository. One missing secret fails the jobs in that row only.

**SonarQube is organization-wide.** Do not create a token per module. Do not store the host or the token in the module repository, and do not paste the token into chat.

| Name | Kind | Value |
|---|---|---|
| `SONAR_TOKEN` | organization Actions **secret** | Global Analysis Token from the SonarQube UI (My Account → Security). Callers pass `secrets.SONAR_TOKEN`. The token must be allowed to create a project, which is how the first `main` scan provisions `sonar.projectKey`. |
| `SONAR_HOST_URL` | organization Actions **variable**, not a secret | `http://sonarqube.51.178.114.227.sslip.io`. Callers pass `vars.SONAR_HOST_URL`. |

If the first scan says `SONAR_TOKEN` or `SONAR_HOST_URL` is empty, the organization secret or variable is not granted to that repository. Ask the user to allow the repository on the organization secret and variable. Do not create a second token.

---

## Phase 1 — Python / uv baseline (if API)

In the directory that holds `pyproject.toml` + `uv.lock` (usually `backend/`):

- Python **3.12**, **uv** `0.12.23`, `uv sync --frozen --all-groups` locally.
- **`deepidoo-contracts`** git tag **`v0.5.0`** in `pyproject.toml` / lock (not an editable path in the prod image).
- **Ruff** + **pytest**; optional **`[tool.importlinter]`** (see `auth-service` `pyproject.toml`).
- **`coverage-baseline.txt`** — one decimal floored % from a local run; commit it **before** setting `coverage_source`, or the first CI run fails the ratchet.
- **`.env.example`** with inert URLs and `DEEPILOT_*` variables documented.

**Dockerfile** (prod): match `auth-service/backend/Dockerfile` — `python:3.12.16-slim-trixie`, `apt-get upgrade` before installing git, `uv==0.12.23` only for `uv sync --frozen --no-dev`, then `pip uninstall -y uv`. BuildKit secret `github_token`. `CMD` via `.venv/bin/uvicorn` (no `uv run` in the image). Leave `uv` installed and Trivy fails the image job: 0.12.23 has a fixed critical advisory (`GHSA-hq85-5cpj-mr62`).

---

## Phase 2 — deepilot + `/api/v1/health`

1. Add `deepilot` at git tag **`v0.2.0`** to **dependencies** and `[tool.uv.sources]`.
2. In `app/main.py` (pattern from `auth-service`):

   - `from deepilot import TelemetrySettings, install, settings_from_env, …`
   - After `FastAPI()` and routers: if `DEEPILOT_SERVICE_NAME` set → `install(app, settings_from_env())`, else local `TelemetrySettings` for dev.
   - Instrument Redis/SQLAlchemy **after** startup DB work (lifespan), not before.

3. Expose **`GET /api/v1/health`** without requiring live DB for the CI probe (probe does not run lifespan).

4. Local check: `DEEPILOT_CI_PROBE=1 DEEPILOT_SERVICE_NAME=ci uv run python -m deepilot.probe app.main:app`.

---

## Phase 3 — GitHub Actions (`ci-workflows`)

Clone `ci-workflows` when it is not next to the service repo. When the clone exists, `git checkout main` and `git pull` before reading workflows. Create `.github/workflows/ci.yml` from `ci-workflows/examples/service.yml`. Copy **`auth-service/.github/workflows/ci.yml`** (profile A) or **`platform-api/.github/workflows/ci.yml`** (profile B) after those files call `service.yml`.

**Pin these tags** (update only when [ci-workflows/README](https://github.com/Deepidoo-s-new-age/ci-workflows/blob/main/README.md) says so):

| Caller | Workflow | Tag |
|---|---|---|
| service CI | `service.yml` | `ci-v1.0.28` |
| preview | `preview.yml` | `ci-v1.0.28` |
| library test | `python-package.yml` | `ci-v1.0.25` |
| library release | `python-release.yml` | `ci-v1.0.25` |
| npm release | `js-package.yml` | `ci-v1.0.25` |

`service.yml` calls the test, architecture, security, SonarQube, image, and promote workflows from that same commit. Do not pin those workflows again in the service repo.

The caller grants this permissions block and passes `SCHEMAS_READ_TOKEN`, `SONAR_TOKEN`, and `HELM_CHARTS_TOKEN` by name. `service.yml` maps those secrets into the nested workflows. Semgrep blocks `secrets: inherit` on the caller. GitHub keeps the intersection of the caller permissions and the called workflow. Missing `id-token: write` makes the sign step fail after a successful push. Missing `pull-requests: write` makes the SonarQube comment fail after a successful scan.

```yaml
permissions:
  contents: read
  actions: write
  packages: write
  id-token: write
  pull-requests: write

jobs:
  ci:
    uses: Deepidoo-s-new-age/ci-workflows/.github/workflows/service.yml@ci-v1.0.28
    secrets:
      SCHEMAS_READ_TOKEN: ${{ secrets.SCHEMAS_READ_TOKEN }}
      SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
      HELM_CHARTS_TOKEN: ${{ secrets.HELM_CHARTS_TOKEN }}
    with:
      coverage_source: app
      backend_image_name: your-service
      promote_service_id: your-service
```

**Caller inputs** (omit a key when the default fits):

- `working_directory`: `backend` (default) or `.`
- `coverage_source: app` when the ratchet is ready
- `checkout_contracts`: default false, for a lockfile that installs contracts from a git tag
- Do not set `telemetry_path`. The probe is `GET /api/v1/health`. Set `telemetry_app` only when the ASGI symbol is not `app.main:app` (Deep Desk serves Socket.IO as `app` and the FastAPI app as `api`)
- `webapp_database_url` when pytest needs a different inert URL
- `sonar: true` to import coverage. `sonar_working_directory` when that directory differs from `working_directory`
- `backend_image_name`: GHCR image name
- `frontend_app: true` and `frontend_image_name` when the Vue app is tested and published
- Do not set `frontend_working_directory` or `frontend_context`. The default is `frontend`.
- `frontend_clone_deesplay: false` and `frontend_mount_secret: true` for a new module, which installs `@deepidoo-s-new-age/deesplay@1.2.1` from GitHub Packages. The Vue entry calls `setupDeesplay`. Do not copy `deepipush`'s Git commit pin
- `frontend_secret_id: npm_token` when the Dockerfile mounts an npm token (`messaging`)
- `frontend_image_name` without `frontend_app` when the image is built but `vue-app` must not install (`deepipush`)
- `promote_service_id`: helm-charts branch suffix `promote/<id>`. Required while `promote` stays true (the default). A push to `main` fails when it is empty
- `sync_companions: true` only for images listed in `tools/sync_companion_digests.py` `PAIRS` (`auth-service`, `platform-api`)
- `extra_backend_values`: comma-separated extra preproduction basenames that receive the backend digest (a worker chart)
- `promote: false` to publish images without opening a helm-charts pull request

Images push only on a push to `main`. A pull request builds them and does not push. SonarQube does not block the image jobs.

### SonarQube

Set `sonar: true` only in the same commit that adds `sonar-project.properties` at the repository root. Run `test -f sonar-project.properties` before enabling the flag. A caller copied from `auth-service` or `platform-api` does not mean this repository has the file (`messaging` failed on `main` for that reason). Do not copy a `sonar` job. `service.yml` downloads the `coverage` artifact from the test job and passes `vars.SONAR_HOST_URL` and `secrets.SONAR_TOKEN`. A red quality gate does not fail the job and does not block merge.

`working_directory` is the directory whose pytest `coverage.xml` is imported, unless `sonar_working_directory` is set. Use `backend` when the API lives under `backend/` (auth-service). Use `.` when the API is the repository root (platform-api).

Commit `sonar-project.properties` at the **repository root**. The job looks for that file there, not inside `working_directory`.

| Property | Rule |
|---|---|
| `sonar.projectKey` | One token, no spaces. The repository name (`auth-service`, `platform-api`). This is the `main` project. |
| `sonar.projectName` | Same display name as the key. |
| `sonar.sources` | Paths from the repository root. A service with a UI: `backend/app,frontend/src`. platform-api: `backend/app`. |
| `sonar.tests` | Test directory. auth-service: `backend/tests`. platform-api: `tests`. |
| `sonar.python.coverage.reportPaths` | `coverage.xml` when `working_directory` is `.`. `backend/coverage.xml` when it is `backend`. The workflow prefixes class filenames in that report so they match `sonar.sources`. |
| `sonar.python.version` | `3.12` |
| `sonar.exclusions` | Caches and build output: `__pycache__`, `.venv`, `node_modules`, `dist`, `.ruff_cache`, `htmlcov`. |

On a push to `main`, the scan updates `sonar.projectKey`. On a pull request, the scan uses `<projectKey>-pull-request` so the `main` project is not replaced. Community Build keeps one branch per project. After the server accepts the report, the job posts or updates one pull request comment: quality gate, bugs, vulnerabilities, security hotspots, code smells, coverage, duplication, and the dashboard link. The check summary shows the same text. The dashboard link shows whichever pull request was scanned last. The table is the commit that posted it.

Do not set `sonar.qualitygate.wait=true`. Do not fail the caller when the gate is red. A missing `SONAR_HOST_URL`, `SONAR_TOKEN`, or `sonar-project.properties` fails the job. A compute-engine failure fails the job, because then there is no report to comment. The server is one Community Build for the cluster (`http://sonarqube.51.178.114.227.sslip.io`); it is not installed per environment.

**Promote:** do not copy the shell script. `promote_service_id` is the helm-charts branch `promote/<id>`. Profile A also sets `frontend_image_name`. Set `sync_companions: true` only when this service's images are in `PAIRS`. A second values file that must record the same backend digest is `extra_backend_values`.

Libraries without FastAPI use **`python-package.yml`** — no deepilot probe.

---

## Phase 4 — Docker / GHCR

- Image name = `backend_image_name` / `frontend_image_name` (e.g. `auth-service-backend`).
- `service.yml` pushes only on a push to `main`. A pull request builds without pushing.
- Images wait for tests, architecture, security, and the Vue job when `frontend_app` is true. They do not wait for SonarQube.
- Frontend image (profile A): set `frontend_image_name` on the same caller. Do not set `frontend_context`. `frontend_clone_deesplay` stays false and `frontend_mount_secret` stays true, including on auth-service. Set `frontend_secret_id` to the id the Dockerfile mounts (`github_token` or `npm_token`).
- The image workflow inside `service.yml` runs Trivy, syft, and cosign after the build. Trivy fails HIGH/CRITICAL findings that have a vendor fix (`--ignore-unfixed`). Upgrade OS packages in the Dockerfile (`apt-get upgrade` or `apk upgrade`) so fixed packages are not left in the base layer. A repository-root `.trivyignore` replaces the action default. syft writes a CycloneDX SBOM and does not fail the job. cosign signs the digest only when the image is pushed.
- Do not vendor the supply-chain script or call `.github/actions/supply-chain-image` from the service repo. A relative action path resolves in the caller, which has no such action.

Package visibility: org GHCR; cluster needs `ghcr` pull secret (already on shared cluster).

---

## Phase 5 — Architecture, OpenAPI, coverage

For HTTP services:

1. **`docs/module.yaml`** — route groups match FastAPI (business modules).
2. **`docs/openapi.json`** — committed; regenerated in CI (`ci-v1.0.8+` same-commit compare).
3. **`docs/architecture-baseline.txt`** — one waiver per line for known gaps until YAML catches up (foundations use this heavily).
4. Run locally: clone `.github` and run `tools/validate_architecture.py --mode check` with the same paths the architecture workflow uses.
5. Every `FastAPI()` imports `protect_openapi_docs` from `deepidoo_contracts.openapi_docs` and calls it. Pin `deepidoo-contracts` `>= 0.5.0`. A vendored `app/core/openapi_docs.py` fails the architecture job. `docs/architecture-baseline.txt` cannot waive that gap. Set `OPENAPI_DOCS_USERNAME` and `OPENAPI_DOCS_PASSWORD` in the deployment secret, not in Helm values.

Import-linter: add contracts to `pyproject.toml` when enforcing handler boundaries.

---

## Phase 6 — Optional Vue CI (profile A / module UI)

- Set `frontend_app: true`. The UI directory default is `frontend`.
- `frontend/.npmrc`: scope registry, `legacy-peer-deps` if needed. The token is `SCHEMAS_READ_TOKEN`, passed by `service.yml`.
- `frontend_run_build` stays false until a clean production build exists in CI.
- **dependency-cruiser** in the web job when the `auth-service` pattern is required.

Module **`frontend/`**: same caller inputs, plus `frontend_image_name`. Final nginx image: match `auth-service/frontend/Dockerfile` — `nginx:1.30.6-alpine3.24` and `apk upgrade --no-cache`. `nginx:1.27-alpine` fails Trivy on fixed Alpine 3.21 findings. Do not add a second publisher that pushes `:latest`.

---

## Phase 7 — `helm-charts`

Clone `helm-charts` when it is not next to the service repo. When the clone exists, `git checkout main` and `git pull` before creating a chart or values file. Edit that checkout in a **separate PR** (often opened by promote, but **first deploy** needs manual scaffolding):

1. **Values** — four files per API (+ frontend if any):
   - `environments/preproduction/<image>.values.yaml`
   - `environments/production/<image>.values.yaml`
   - `environments/preview/<image>.values.yaml` (if previews)

   Copy from `auth-service-backend.values.yaml`. Set:
   - `image.repository`, empty or pinned `digest`
   - `env` + **`DEEPILOT_*`** endpoints (`tempo`, `loki`, `prometheus` in namespace)
   - `ingress.host`, `probes.path: /health`
   - `migrate` / `seed` blocks when the image contains Alembic / seed commands
   - `argocdSyncWave: "3"` in preview, preproduction, and production, on the backend, the worker, and the frontend. Leave `migrate.syncWave` at `"1"` and `seed.syncWave` at `"2"`. Production keeps `seed.enabled: false`. The rendered order is migrate, then seed, then the Deployment.

2. **`environments/{preproduction,production}/helmfile.yaml`** — add migrate + backend (+ frontend) releases with `needs` on postgres/redis/telemetry like existing services.

3. **`argocd/apps/applications.yaml`** — `preproduction-<service>` and `production-<service>` Applications (multi-source: backend, optional job seed, optional frontend, `ref: values`). Set the **Application** sync-wave after `platform-api` when the module seeds data that others depend on (see comments on `preproduction-auth-service`). That annotation orders Applications. `argocdSyncWave` in the values orders the Deployment against the migrate and seed hooks inside one Application.

4. **`helm-charts/.github/workflows/promote-production.yml`** — add checkbox + service list entry when the module reaches production.

5. **Postgres** — if new schema: `charts/postgres` init or app startup `CREATE SCHEMA` (document in values/README).

Run `helm-charts` CI locally if possible: helmfile render / kubeconform per repo docs.

---

## Phase 8 — Observability

1. **Deployment env** — same `DEEPILOT_*` as preproduction values (already in phase 7).

2. **Uptime / blackbox** — `environments/preproduction/prometheus.values.yaml` → `externalProbes`:
   add `{ service: <name>, url: http://<ingress>/api/v1/health }`.

3. **5xx alert** — `charts/prometheus/rules/server-errors.yaml`:
   duplicate `AuthServiceServerError` rule with `service_name="<DEEPILOT_SERVICE_NAME>"`.

4. **Grafana** — dashboards `service.json`, `errors.json`, `uptime.json` use label `service_name`; new services appear automatically once metrics flow. No JSON edit unless custom panels are required.

5. **Local parity** — `helm-charts/local/otel/` dashboards and `prometheus.yml` probes: add probe + compose env for `DEEPILOT_*` when using **`add-compose-service`**.

---

## Phase 9 — Preview (optional)

Only if the module needs PR namespaces:

1. **`preview.yml`** — copy `ci-workflows/examples/preview-service.yml`, set `service_id`, image names, `clone_deesplay`, and optional `build_frontend`; pin `@ci-v1.0.28`. Do not set `frontend_context`; the default is `frontend`. Do not copy the label `if`: `preview.yml` runs on the `preview` label, on `synchronize` while that label is present, or on `workflow_dispatch`. API-only callers leave `build_frontend` false. **Run workflow** must still add the `preview` label (`label` uses `!cancelled()` so a skipped frontend job does not skip it).
2. **`argocd/apps/preview-applicationsets.yaml`** — new ApplicationSet (copy `preview-auth-service` block). Each preview namespace is a **preproduction lookalike**: Postgres, Redis, existing foundations at **companion** digests, PR service at **`head_sha`**, migrate+seed, in-cluster service URLs.
3. **`environments/preview/companion-*.values.yaml`** — preproduction digest. The service caller sets `sync_companions: true` only when its images are in `PAIRS`; `service.yml` then runs `sync_companion_digests.py`.
4. **`charts/preview-namespace/values.yaml`** / **`preview-sweeper`** — add repo name to allowed set; raise quota if the stack grows.
5. Label **`preview`** on PR; several labeled PRs may run **concurrently** (one namespace each).

**auth-service**: backend + frontend on the PR; **platform-api**: backend on the PR. Both ApplicationSets today also deploy the **other** foundation as companion.

Document in `helm-charts/docs/previews.md` when behavior differs.

---

## Phase 10 — Local stack (optional)

Run **`add-compose-service`** to add API/UI to `helm-charts/local/docker-compose.yml`, `repos.tsv`, `dev-*.yml` overlay, Traefik host, `DEEPILOT_*` in compose env.

---

## Phase 11 — Repo hygiene

- **`CODEOWNERS`** — e.g. `* @Deepidoo-s-new-age/devs`
- **`renovate.json`** — narrow bumps (auth only enables `deepidoo-contracts` + deesplay)
- Remove legacy **`docker.yml`** / duplicate CI if present
- **No repo-local `docker-compose.yml`** once the service is in `helm-charts` (local = `local/docker-compose.yml` + `overlays/dev-*.yml` only)
- README: link to deploying docs and required secrets

---

## Phase 12 — Verification

| Check | How |
|---|---|
| CI green on PR | The `ci` job's nested checks pass, including Telemetry. Every image `main` publishes was built on the PR (push only on `main`) |
| SonarQube comment | The pull request has one SonarQube comment after `sonar`. A red quality gate still leaves that job green |
| Preview label | API-only **Run workflow** adds the `preview` label |
| Image on `main` | GHCR tag = git sha |
| Promote PR | Opened in `helm-charts` with digest |
| Argo sync | Application Healthy after merge |
| `GET /api/v1/health` via Ingress | 200, and the handler does not touch the database |
| Other New Age services | Clients call platform-api, auth-service, scheduler, and other modules at `/api/v1/...` on an origin base URL. The path and method match the callee |
| Skeleton | Tree and pins match MODULE-SKELETON.md, or the diff is one of that file's exceptions |
| Grafana Service dashboard | `service_name` dropdown lists the service after traffic |
| Preview | Label `preview` → pr-* URL 200 (if enabled) |

Report **tag pins**, **open PR URLs**, and **debt** (rulesets on Free plan, missing Alembic, preview not configured) separately from completed work.

## Related skills

| Skill | Role |
|---|---|
| `new-module` | Contract, skeleton, and CI/CD callers in one generation |
| `add-compose-service` | Local Compose only |
| `setup-local` | Clone workspace |
| `update-module-contract` | After route changes |

## Out of scope unless asked

- GitHub rulesets / branch protection (org plan limits)
- SOPS / External Secrets (image Trivy, syft, and cosign are in `image.yml` / `vue-image.yml` `@ci-v1.0.21`, not here)
- `scheduler` Celery worker charts (see RULE-GLOBAL-SCHEDULER)
- Scopes in `auth-service` / Play integration

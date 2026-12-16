# wire-module-cicd — reference map

Canonical implementations: **`auth-service`** (profile A), **`platform-api`** (profile B).

## Service repository — profile A (`auth-service`)

| Path | Purpose |
|---|---|
| `.github/workflows/ci.yml` | One job `ci` → `service.yml` `@ci-v1.0.28`, passing `SCHEMAS_READ_TOKEN`, `SONAR_TOKEN`, and `HELM_CHARTS_TOKEN` by name. Inputs: `sonar`, `frontend_app`, `frontend_clone_deesplay: false`, `frontend_mount_secret: true`, `promote_service_id: auth-service`, `sync_companions: true`. The UI directory and the health path are the workflow defaults (`frontend`, `/api/v1/health`). |
| `sonar-project.properties` | Repository root. `projectKey` `auth-service`. Sources `backend/app,frontend/src`. Coverage `backend/coverage.xml`. `sonar` `working_directory` is `backend` |
| `.github/workflows/preview.yml` | Thin caller → `ci-workflows` `preview.yml` (`ci-v1.0.28`). The label guard lives in the reusable workflow |
| `backend/pyproject.toml` | `deepilot`, contracts git pin, ruff, import-linter |
| `backend/uv.lock` | Frozen deps |
| `backend/coverage-baseline.txt` | Coverage ratchet floor |
| `backend/app/main.py` | `install()`, lifespan instrumentation order |
| `backend/Dockerfile` | `python:3.12.16-slim-trixie`, `apt-get upgrade`, `uv sync --no-dev`, uninstall `uv`, BuildKit `github_token` |
| `backend/.env.example` | `DEEPILOT_*`, DB, Redis |
| `docs/module.yaml` | Architecture validator input (foundations: baseline-heavy) |
| `docs/openapi.json` | Committed OpenAPI |
| `docs/architecture-baseline.txt` | Waived routes until YAML complete |
| `frontend/Dockerfile` | `nginx:1.30.6-alpine3.24` + `apk upgrade`; SPA + proxy `/v1` |
| `frontend/.npmrc` | Registry auth for `@deepidoo-s-new-age/deesplay@1.2.1`. No `file:` link. No npm token committed in the image |
| `CODEOWNERS` | Review ownership |
| `renovate.json` | Dependency bot scope |

### `ci.yml` job graph (inside `service.yml`, not in the caller)

```
test ──► sonar (pull request comment; not a merge gate)
test ──┐
arch ──┼──► backend-image ──┐
sec ───┤                     ├──► promote (main only)
web ───┘                     │
       frontend-image ───────┘
```

### Promote targets (auth-service)

| File in `helm-charts` |
|---|
| `environments/preproduction/auth-service-backend.values.yaml` |
| `environments/preproduction/auth-service-frontend.values.yaml` |

Branch: `promote/auth-service`.

---

## Service repository — profile B (`platform-api`)

| Path | Notes |
|---|---|
| `.github/workflows/ci.yml` | `service.yml` `@ci-v1.0.28`. `working_directory: .`, `sonar: true`, no frontend inputs, `promote_service_id: platform-api-backend`, `sync_companions: true` |
| `sonar-project.properties` | Repository root. `projectKey` `platform-api`. Sources `app`. Coverage `coverage.xml` |
| `app/main.py` | Same deepilot pattern |
| `Dockerfile` | Context repo root; same Python base and `uv` uninstall as auth-service |
| Promote file | `environments/preproduction/platform-api-backend.values.yaml` |
| Branch | `promote/platform-api-backend` |

---

## `ci-workflows` pins (current on `main` services)

Clone `https://github.com/Deepidoo-s-new-age/ci-workflows.git` beside the service repo when it is missing. Otherwise `git checkout main` and `git pull` before reading `README.md`, `examples/`, or a workflow file.

| Caller | Tag |
|---|---|
| `service.yml`, `preview.yml` | `ci-v1.0.28` |
| Direct `image.yml`, `vue-image.yml` | `ci-v1.0.21` |
| Direct `sonarqube.yml` | `ci-v1.0.24` |
| Libraries (`python-package.yml`, `python-release.yml`, `js-package.yml`) | `ci-v1.0.25` |

`service.yml` at `ci-v1.0.28` includes the image supply chain (Trivy on fixed HIGH/CRITICAL, syft, cosign). The service caller grants `id-token: write` on the workflow permissions block. Do not pin `ci-v1.0.15`–`ci-v1.0.20` on a direct image call: those tags either resolve the composite action in the caller repository or download syft/Trivy releases that 404.

Examples to copy:

- `ci-workflows/examples/service.yml` — service CI
- `ci-workflows/examples/preview-service.yml` — preview
- `ci-workflows/examples/python-package.yml` — library test
- `ci-workflows/examples/python-release.yml` — library release
- `ci-workflows/examples/js-package.yml` — npm release

---

## `helm-charts` — auth-service touchpoints

Clone `https://github.com/Deepidoo-s-new-age/helm-charts.git` beside the service repo when it is missing. Otherwise `git checkout main` and `git pull` before creating a chart, values file, helmfile release, or Argo app.

| Path | Purpose |
|---|---|
| `environments/preproduction/auth-service-backend.values.yaml` | Digest, env, migrate/seed, ingress, DEEPILOT |
| `environments/preproduction/auth-service-frontend.values.yaml` | Frontend digest, proxy to backend |
| `environments/production/*` | Same shape; digest from promote workflow |
| `environments/preview/*` | PR values + `companion-*` (preproduction digest); full-stack preproduction lookalike per `pr-*` namespace |
| `environments/preproduction/helmfile.yaml` | `auth-service-backend-migrate`, backend, (frontend in full file) |
| `environments/production/helmfile.yaml` | Production releases |
| `argocd/apps/applications.yaml` | `preproduction-auth-service`, `production-auth-service` |
| `argocd/apps/preview-applicationsets.yaml` | `preview-auth-service` generator |
| `argocd/apps/preview-sweeper.yaml` | Repo allowlist |
| `environments/preproduction/prometheus.values.yaml` | `externalProbes` auth ingress URL |
| `charts/prometheus/rules/server-errors.yaml` | `AuthServiceServerError` alert |
| `charts/grafana/dashboards/*.json` | Generic `service_name` templates |
| `.github/workflows/promote-production.yml` | `auth-service` checkbox |

### Values snippet — telemetry env (cluster)

```yaml
DEEPILOT_SERVICE_NAME: auth-service
DEEPILOT_ENVIRONMENT: preproduction
DEEPILOT_TEMPO_ENDPOINT: http://tempo:4318
DEEPILOT_LOKI_ENDPOINT: http://loki:3100/otlp
DEEPILOT_PROMETHEUS_ENDPOINT: http://prometheus:9090/api/v1/otlp
```

### Argo CD Application sources (preproduction-auth-service)

1. `charts/backend` → `auth-service-backend.values.yaml`
2. `charts/job` → seed (when enabled)
3. `charts/frontend` → `auth-service-frontend.values.yaml`
4. `ref: values` for `$values/...` paths

Application sync wave **2** (after `platform-api` wave **1**). That orders this Application against the others.

Inside the values, preview, preproduction, and production keep one order: migrate hook wave 1, seed hook wave 2, workload wave 3. That covers the backend, the worker, and the frontend. The chart defaults are the same (`charts/job`, `charts/backend`, `charts/frontend`). Production leaves `seed.enabled: false`. Do not leave `argocdSyncWave` empty and do not put seed on wave 3.

---

## deepilot probe (CI)

Invoked by `python-service.yml` step **Telemetry**:

```bash
DEEPILOT_SERVICE_NAME=ci DEEPILOT_ENVIRONMENT=ci \
  uv run python -m deepilot.probe app.main:app
```

Failures: missing dependency, no `install()`, no span/log on `GET /api/v1/health` (default path).

Implementation: `deepilot/src/deepilot/probe.py`.

---

## Local stack (`helm-charts/local`)

**Policy:** no `docker-compose.yml` in service repos — only this workspace file + overlays.

| Path | Purpose |
|---|---|
| `helm-charts/local/docker-compose.yml` | All wired apps (auth, platform, modules), Traefik labels |
| `helm-charts/local/overlays/dev-auth.yml` | DEV mounts `contracts` + `deepilot` |
| `helm-charts/local/overlays/dev-platform.yml` | Same pattern for platform-api |
| `helm-charts/local/otel/prometheus.yml` | Blackbox / health probes |
| `helm-charts/local/otel/grafana/dashboards/` | Parity with cluster Grafana JSON |

Skill: **`add-compose-service`**.

---

## Business module naming cheat sheet

When wiring **DeepiVoice**, **DeepiFlow**, etc.:

| Concept | Pattern |
|---|---|
| Repo | `deepivoice`, `deepiflow`, … |
| GHCR image | `<repo>-backend` or match existing convention |
| `DEEPILOT_SERVICE_NAME` | Short product id (`deepivoice`) — stable in metrics |
| Helm release | `<image-name>` without `ghcr.io` prefix |
| Module contract | `docs/module.yaml` **required** for architecture gate |

If the module is **`design_mode: frontend_only`**, stop before phases 1–4 (backend/deepilot) unless the user clears design mode.

---

## Checklist export (paste in PR description)

```markdown
### CI/CD wiring
- [ ] service CI pins `service.yml@ci-v1.0.28` and passes `SCHEMAS_READ_TOKEN`, `SONAR_TOKEN`, and `HELM_CHARTS_TOKEN` by name
- [ ] preview pins `preview.yml@ci-v1.0.28` and does not copy the label `if`
- [ ] `sonar-project.properties` is committed at the repository root in the same change as `sonar: true`; the flag is omitted when the file is absent. SonarQube is not a merge gate
- [ ] coverage path matches `working_directory` (`backend/coverage.xml` or `coverage.xml`)
- [ ] workflow permissions include `id-token: write` and `pull-requests: write`; Dockerfile upgrades OS packages and does not leave `uv` installed
- [ ] `design_mode` is not `frontend_only`
- [ ] deepilot git tag `v0.2.0` (or newer) + install() in main
- [ ] `deepidoo-contracts` git tag `v0.5.0` (same tag as `auth-service` and `platform-api`)
- [ ] one caller job `ci`; Dockerfile path matches `backend_context` or `working_directory`
- [ ] `promote_service_id` is set; `sync_companions` only for companion `PAIRS`
- [ ] Tree matches MODULE-SKELETON.md: plural `backend/app` layers, `alembic/` beside `app`, `frontend/` or no UI. Caller does not set `frontend_working_directory`, `frontend_context`, or `telemetry_path`
- [ ] `GET /api/v1/health` does not touch the database. Helm probes use that path
- [ ] Clients call platform-api, auth-service, scheduler, and other modules at `/api/v1/...`. Base URLs are origins. `downstream` uses that path
- [ ] hatchling, Ruff `E,F,I,UP,B,SIM`, and the skeleton package floors
- [ ] frontend directory is `frontend`, shell is `src/layouts/AppShell.vue`, entry calls `setupDeesplay`, and the app depends on `@deepidoo-s-new-age/deesplay@1.2.1` (`frontend_clone_deesplay: false`, `frontend_mount_secret: true`)
- [ ] values use digests, never `:latest`
- [ ] companion `PAIRS` updated only when other previews run this image
- [ ] coverage-baseline.txt
- [ ] docs/module.yaml + openapi.json + architecture-baseline.txt
- [ ] Asked the user to create both repository secrets: `SCHEMAS_READ_TOKEN` (classic PAT, `repo` + `read:packages`) and `HELM_CHARTS_TOKEN` (fine-grained, `helm-charts` only)
- [ ] Promote job uses `HELM_CHARTS_TOKEN`
- [ ] helm-charts values (preprod/prod/preview) render migrate wave 1, then seed wave 2, then workload wave 3
- [ ] helmfile + Argo Application
- [ ] prometheus externalProbes + server-errors rule
- [ ] preview.yml + ApplicationSet (if applicable)
- [ ] `helm-charts/local` compose + `dev-*.yml` (no repo `docker-compose.yml`)
```

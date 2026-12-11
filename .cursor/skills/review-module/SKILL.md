---
name: review-module
description: >-
  Review a New Age module for drift between docs/module.yaml and the codebase
  (routes, purposes, access honesty, forbidden cross-service access). Use before
  merge, during architecture review, or when invoking /review-module.
disable-model-invocation: true
---

# Review Module

Contrôle de cohérence **contrat ↔ code** pour un module New Age.
Le barème d'architecture est [docs/MODULE-SKELETON.md](../../../docs/MODULE-SKELETON.md) (figé le 2026-12-09).

## Entrées

- Chemin du module (ex. `play_music_ai/`)
- `docs/module.yaml` (obligatoire — sinon stopper et demander `/new-module` ou création du YAML)

## Checks

1. **YAML présent et rempli** — `module_id`, capability, authorization, data, dependencies.
2. **Chaque groupe API du code** a une entrée YAML (prefix) avec `purpose`, `actors`, `access`, `source`.
3. **Chaque route UI production** a une entrée avec `purpose`, `actors`, `api_groups`, `source`.
4. **Honnêteté accès** — pas de scope inventé ; flagger `currently_unprotected` / `mixed_by_endpoint` manquants.
5. **Downstream** — appels HTTP vers platform-api / auth déclarés.
6. **Forbidden** — pas de SQL croisé ni d'import applicatif d'un autre service (spot-check).
7. **Front** — dossier `frontend/`. Shell dans `src/layouts/AppShell.vue`. `@deepidoo-s-new-age/deesplay@1.2.0`, entry `setupDeesplay`. `@vtmn-play` seulement dans deepipush.
8. **Squelette** — `backend/app` avec couches plurielles, `alembic/`, `route_prefix: /api/v1`, sonde `/api/v1/health`, contracts v0.4.0, deepilot v0.2.0, Redis `>=8.0.1`, FastAPI `>=0.141.1`, npm et Node `>=22`. Service CI pin `ci-v1.0.26`.
9. **Exceptions** — DuckDB dans messaging. Vitamin dans deepipush. Librairies sans dossier `backend/`.
10. **Écarts connus** — lister sans les « corriger » silencieusement.

## Sortie

```markdown
## Review module — [module_id]

**Verdict :** OK | Drift | Bloquant

### Drift
| Sévérité | Sujet | Constat | Action suggérée |
|---|---|---|---|
| … | … | … | update YAML / fix code / enregistrer scope |

### OK
- …
```

Ne pas modifier le code ni le YAML sans demande explicite après le rapport.

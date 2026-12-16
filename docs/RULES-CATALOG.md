# New Age — Catalogue des règles

Publié à titre indicatif. Les règles globales sont des `.mdc` sous [`docs/rules/`](rules/) ;
en local, le workspace New Age les charge via des symlinks dans `.cursor/rules/`.

## Règles globales

| Nom | Fichier | Contenu | Application | Fichiers |
|---|---|---|---|---|
| New Age ecosystem architecture | [`rules/RULE-GLOBAL-ECOSYSTEM-ARCHITECTURE.mdc`](rules/RULE-GLOBAL-ECOSYSTEM-ARCHITECTURE.mdc) | Rôles des dépôts, sens des dépendances, frontières service/données | Always | Tous |
| New Age language and stack | [`rules/RULE-GLOBAL-STACK.mdc`](rules/RULE-GLOBAL-STACK.mdc) | Langages et techno par défaut (Python/FastAPI, Vue 3/TS, PG, Redis, Helm) ; interdits sans décision | Always | Tous |
| Business module contract | [`rules/RULE-GLOBAL-MODULE-CONTRACT.mdc`](rules/RULE-GLOBAL-MODULE-CONTRACT.mdc) | YAML module : purpose, actors, access, source ; propriété des routes et données | Always | Tous |
| Module design mode | [`rules/RULE-GLOBAL-DESIGN-MODE.mdc`](rules/RULE-GLOBAL-DESIGN-MODE.mdc) | Si `design_mode: frontend_only` dans `docs/module.yaml` → travail UI/docs uniquement | Always | Tous |
| Module production UI layout | [`rules/RULE-GLOBAL-MODULE-LAYOUT.mdc`](rules/RULE-GLOBAL-MODULE-LAYOUT.mdc) | Coque module (`frontend/`, `src/layouts/AppShell.vue`, stage accueil, Inter, Deesplay 1.2.1) — réf. DeepiVoice ; **pas Play** | Always | Modules métier (`frontend/`, Kiosk EJS/CSS) |
| Scheduler (job planning) | [`rules/RULE-GLOBAL-SCHEDULER.mdc`](rules/RULE-GLOBAL-SCHEDULER.mdc) | Beat + Redis + CRUD plannings ; workers et `task_name` dans les modules — pas d’exécution métier dans scheduler | Always | `scheduler/`, jobs Celery cross-module, Helm broker |
| Identity and authorization ownership | [`rules/RULE-GLOBAL-IDENTITY-AUTHORIZATION.mdc`](rules/RULE-GLOBAL-IDENTITY-AUTHORIZATION.mdc) | Émission/validation JWT, scopes actuels, licences vs flags, moindre privilège | Intelligent/file-scoped | `**/*.{py,ts,tsx,vue,js,mjs,mts,csv,yaml,yml}` |
| API contracts and data boundaries | [`rules/RULE-GLOBAL-API-DATA-BOUNDARIES.mdc`](rules/RULE-GLOBAL-API-DATA-BOUNDARIES.mdc) | `/v1`, couches, propriété des DTO, pagination, invalidation de cache, clients HTTP | Intelligent/file-scoped | `**/*.{py,ts,tsx,vue,js,mjs,mts}` |
| Production frontend integration | [`rules/RULE-GLOBAL-FRONTEND-INTEGRATION.mdc`](rules/RULE-GLOBAL-FRONTEND-INTEGRATION.mdc) | `play → playdoo → deesplay` (dans `play`), fronts de modules, migration API | Intelligent/file-scoped | `**/*.{ts,tsx,vue,js,scss,css}` |
| Tenant organisation (X-ORGANIZATION-ID) | [`rules/RULE-GLOBAL-TENANT-ORGANISATION.mdc`](rules/RULE-GLOBAL-TENANT-ORGANISATION.mdc) | Org du JWT (borne) vs org courante (header), flags de visibilité bornés, 404/403, tokens module, appelants | Intelligent/file-scoped | `**/*.{py,ts,tsx,vue,js,mjs,mts}` |
| Security and delivery baseline | [`rules/RULE-GLOBAL-SECURITY-QUALITY.mdc`](rules/RULE-GLOBAL-SECURITY-QUALITY.mdc) | Secrets, isolation tenant, tests, qualité, statut honnête | Always | Tous |

## Règles par dépôt

| Dépôt | Nom | Fichier | Contenu | Application | Globs |
|---|---|---|---|---|---|
| `deepidoo-contracts` | deepidoo-contracts team contract | `.cursor/rules/10-team-contract.mdc` | Contrats partagés uniquement, nommage, semver, impact consommateurs | Always | Tout le dépôt |
| `auth-service` | auth-service routes and permissions | `.cursor/rules/10-routes-permissions.mdc` | Routes possédées, source ACL, enregistrement des scopes, identité module | Conditionnelle | `backend/app/**/*.{py,csv}` |
| `platform-api` | platform-api route and scope contract | `.cursor/rules/10-route-scope-contract.mdc` | Alignement route/scope CRUD, routes core custom, comportement auth | Conditionnelle | `app/api/**/*.py` |
| `platform-api` | platform-api tenant / X-ORGANIZATION-ID | `.cursor/rules/11-tenant-organisation.mdc` | `TenantScope` obligatoire sur `CrudRouter`, visibilité bornée par l'arbre JWT, codes HTTP, cache, tests | Conditionnelle | `app/**/*.py`, `tests/**/*.py` |
| `play` | New Age module integration in Play | `.cursor/rules/frontend/module-integration.mdc` | UI module production, routes, clients, migration `/api/v4` → `/v1` | Conditionnelle | `packages/playdoo/**/*.{ts,vue}` |
| `play_music_ai` | Play Music AI module boundary | `.cursor/rules/module-boundary.mdc` | Objectif, front production, YAML purpose/actors/access/source, scopes | Always | Tout le dépôt |
| `deesplay` | Deesplay repository boundary | `.cursor/rules/team-boundary.mdc` | Source de vérité standalone, isolation du design system | Always | Tout le dépôt |
| `helm-charts` | New Age deployment rules | `.cursor/rules/new-age-deployments.mdc` | Isolation des environnements, images, secrets, migrations, blast radius | Conditionnelle | `environments/**/*` |
| `persistence` | Persistence repository boundary | `.cursor/rules/new-age-data-boundary.mdc` | Dumps sensibles, propriété des bases, isolation Redis, opérations destructives | Always | Tout le dépôt |

## Contrats module (lisibles par machine)

| Fichier | Rôle |
|---|---|
| `deepidoo-contracts/docs/module-contract.TEMPLATE.yaml` | Forme vide partagée (versionnée dans `deepidoo-contracts`) |
| `{module-repo}/docs/module.yaml` | Contrat rempli canonique (versionné dans le module) |
| `play_music_ai/docs/module.yaml` | Play Music AI — objectifs, routes, droits, fichiers, dépendances |

## Écarts connus, assumés par les règles

- `play` n’applique pas encore les scopes JWT dans les métadonnées de route : c’est
  documenté, pas présenté comme fait.
- `play` utilise encore des contrats API historiques alors que les services New Age
  exposent `/v1`.
- Certains scopes de ressources générés par `platform-api` ne sont pas représentés dans
  le catalogue de permissions initial.
- Les copies standalone et embarquée de Deesplay peuvent diverger.
- L’autorisation orientée capacités est une cible ; les scopes actuels restent inchangés.

La validation automatisée envisagée est décrite dans
[CI-CONTRACT-VALIDATION.md](CI-CONTRACT-VALIDATION.md) ; aucun contrôle CI n’est actif.

## Skills d’équipe

Workflows (pas des règles) : [`.cursor/skills/`](../.cursor/skills/README.md) —
`new-module`, `design-module`, `new-project`, `update-module-contract`, `review-module`.

Squelette figé des modules métier (2026-12-09) : [`MODULE-SKELETON.md`](MODULE-SKELETON.md).
Les skills qui créent ou modifient un module le recopient. auth-service (`frontend/`)
et scheduler (`frontend/`, `/scheduler`, `src/scheduler`) sont les deux exceptions.


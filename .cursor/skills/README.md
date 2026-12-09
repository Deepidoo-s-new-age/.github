# New Age — Skills d’équipe

Workflows agents à invoquer (ex. `/new-module`). Source : ce dépôt
[`Deepidoo-s-new-age/.github`](https://github.com/Deepidoo-s-new-age/.github).

Les **règles** restent dans [`docs/rules/`](../../docs/rules/) — une seule référence.
Le squelette figé des modules métier est [`docs/MODULE-SKELETON.md`](../../docs/MODULE-SKELETON.md) (2026-12-09).
Les skills **orchestrent** un workflow ; elles ne remplacent pas les règles.

## Catalogue

| Skill | Déclencheur | Rôle |
|---|---|---|
| [setup-local](setup-local/SKILL.md) | `/setup-local` | Bootstrap workspace local (clone, hosts, Compose, ACL) + alerte repos **BEHIND** (pas de pull auto) |
| [add-compose-service](add-compose-service/SKILL.md) | `/add-compose-service` | Ajouter un service au stack `helm-charts/local/` (compose, profiles, overlay DEV, hosts, doc) |
| [new-module](new-module/SKILL.md) | `/new-module` | Nouveau **module métier New Age** → contrat, squelette figé et callers CI/CD |
| [design-module](design-module/SKILL.md) | `/design-module` | Module en **mode design** → front only + `design_mode: frontend_only` (règle org DESIGN-MODE) |
| [new-project](new-project/SKILL.md) | `/new-project` | Projet **autonome** hors New Age → `project-context` + README (redirige vers new-module si New Age) |
| [update-module-contract](update-module-contract/SKILL.md) | `/update-module-contract` | MAJ `docs/module.yaml` après changement de surface |
| [review-module](review-module/SKILL.md) | `/review-module` | Review drift contrat ↔ code |
| [pr-automation](pr-automation/SKILL.md) | `/pr-automation` | PR auto : règles → YAML → review → Talkspirit |
| [propose-pr](propose-pr/SKILL.md) | `Propose PR` / `Ouvre une PR` | Ouvre une PR front (branche `design/…`, no merge) — designers / produit |

## Installation locale

Options :

1. Ouvrir ce repo dans le workspace (skills sous `.cursor/skills/`).
2. Copier / symlinker un skill vers `{repo}/.cursor/skills/{name}/` d’un dépôt consommateur.
3. Skills Team Cursor (dashboard) : coller ou importer le contenu de chaque `SKILL.md` si votre plan le permet — **pas de sync auto** depuis GitHub.

## Règle de choix

```
Onboarding / stack local           →  setup-local
Nouveau service dans Compose       →  add-compose-service
Besoin New Age (module full-stack) →  new-module
Design / maquettes UI seulement    →  design-module
Projet hors écosystème             →  new-project
Surface déjà existante             →  update-module-contract
Avant merge / audit                →  review-module
Automation PR (dashboard)          →  pr-automation + docs/PR-AUTOMATION.md
Designer / produit : ouvrir une PR →  propose-pr
```

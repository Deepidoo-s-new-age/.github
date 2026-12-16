---
name: new-module
description: >-
  Product-first discovery and technical-design workflow for a New Age business
  module. Understands the requested capability, inspects the New Age foundations,
  proposes architecture and generates a minimal repository skeleton, README,
  docs/module.yaml, docs/technical-design.md, and the module CI/CD callers.
  Use when creating a New Age module or invoking /new-module. Not for generic
  greenfield.
disable-model-invocation: true
---

# New Module (New Age)

Créer un **module métier New Age** à partir d'une description fonctionnelle.

La personne décrit le besoin, les utilisateurs et les parcours. **La skill porte
l'analyse technique** : dépendances, propriété des données, réutilisation de la
plateforme, API, frontend, autorisation et architecture.

Cette skill n'est pas un greenfield générique. Pour un projet hors New Age,
basculer sur **`new-project`**.

## Squelette figé (2026-12-09)

Appliquer [docs/MODULE-SKELETON.md](../../../docs/MODULE-SKELETON.md). Ne pas rouvrir ces décisions. Avant de finir, comparer le dépôt à ce fichier. Un écart qui n'est pas dans son tableau d'exceptions arrête la skill : ne pas livrer un squelette « proche » et ne pas reporter l'écart.

- Dossiers d'un service : `backend/` et, s'il a une UI, `frontend/`. Pas de `frontend-web/`. Pas de `src/<service>/`.
- Chaque handler appelle `app/services`. Le service appelle `app/repositories` et, pour un autre module, `app/clients`. Le handler n'appelle ni un repository ni un autre module, y compris quand la donnée est seulement dans son schéma. `GET /api/v1/health` reste dans le handler.
- `route_prefix: /api/v1`. Sonde `GET /api/v1/health`. Le workflow sonde `/api/v1/health` par défaut.
- Un appel vers platform-api, auth-service, scheduler ou un autre module utilise le `/api/v1` de ce service. L'URL de base est l'origine seule. Le chemin et la méthode viennent des routes du service appelé. Une lecture catalogue est `GET {PLATFORM_API_BASE_URL}/api/v1/contents/music`. `downstream` dans `docs/module.yaml` porte ce même chemin.
- `deepidoo-contracts` **v0.5.0**, `deepilot` **v0.2.0**, `@deepidoo-s-new-age/deesplay@1.2.1`. Ces tags sont créés avant de merger un module qui les épingle.
- Build hatchling. Python `>=3.12`. FastAPI `>=0.141.1`. Alembic `>=1.20` dans `backend/alembic/`. SQLAlchemy `>=2.0.51`. asyncpg `>=0.31.0` si Postgres est async. Redis `>=8.0.1` dès que Redis est une dépendance. uvicorn `>=0.30`. pytest `>=9` et pytest-asyncio `>=0.24`.
- Ruff `>=0.15`, line-length 100, target `py312`, select `E,F,I,UP,B,SIM`. `B008` est ignoré seulement dans `app/api/**/*.py`. ESLint : la config Deesplay (`eslint.config.ts`), script `lint` une fois qu'il sort à 0.
- npm, un seul `package-lock.json`, Node `>=22`. Vue `^3.5.42`, vue-router `^5.0.4`, pinia `^3.0.4`, vuetify `^3.11.8`, vite `^8.4.2`, typescript `~6.0.2`. Ce sont les versions déjà installées par messaging et exigées par Deesplay 1.2.1.
- Chaque app Vue importe `globals.scss` et appelle `setupDeesplay` depuis `@deepidoo-s-new-age/deesplay/plugins`. Vite charge `deesplay()` après le plugin Vue et pointe `vite-plugin-vuetify` vers `styles/settings.scss`. Le shell est `src/layouts/AppShell.vue`, l'accueil `src/views/HomeView.vue`.
- TanStack Query sur un module neuf. Ne pas l'ajouter à un service qui ne l'utilise pas.
- TS/Vue en camelCase. Python et JSON DTO en snake_case. Le front mappe les DTO vers des classes camelCase. Propriétés en anglais américain.
- CI : les défauts sont `frontend` et `/api/v1/health`. Un appelant ne repasse pas ces inputs. Le pin est `ci-v1.0.28`.
- Exceptions : historique DuckDB de messaging. Vitamin (`@vtmn-play`) uniquement pour deepipush. Librairies : `src/<paquet>` ou `packages/deesplay`.

## Principes

- Commencer en langage métier. Ne pas demander à l'utilisateur de concevoir la
  base de données, les routes, les scopes ou les appels inter-services.
- Poser uniquement les questions nécessaires pour comprendre le produit ou
  départager un choix métier réel.
- Inspecter obligatoirement les fondations dans cet ordre :
  `contracts` → `auth-service` → `platform-api`.
- Inspecter un autre module uniquement s'il est explicitement cité dans le
  prompt initial. Sinon, ne pas parcourir tous les modules ; signaler seulement
  les dépendances candidates dans la synthèse.
- Par défaut, l'identité utilisateur vient de `auth-service`.
- Toute donnée possédée par `platform-api` doit être consommée via son API. Ne
  jamais la recopier comme donnée maîtresse du module ni accéder à sa base.
- Les décisions techniques et leurs justifications vont dans
  `docs/technical-design.md`.
- `docs/module.yaml` reste le contrat machine synthétique et doit suivre
  `contracts/docs/module-contract.TEMPLATE.yaml`.
- Le CI/CD du module fait partie de la génération. Suivre **`wire-module-cicd`**
  dans la même passe. Ne pas s'arrêter au contrat pour proposer cette skill
  ensuite.

## Livrables après validation

| Livrable | Rôle |
|---|---|
| Structure minimale du dépôt | Dossiers et fichiers structurants, sans logique métier |
| `README.md` | Présentation humaine, démarrage et liens |
| `docs/module.yaml` | Contrat machine rempli depuis le template de `contracts` |
| `docs/technical-design.md` | Analyse technique et plan d'implémentation |
| `.cursor/rules/module-boundary.mdc` | Frontières persistantes du module |
| `.github/workflows/ci.yml` | Un job `ci` vers `service.yml` |
| `.github/workflows/preview.yml` | Un job `preview` vers `preview.yml` |
| `sonar-project.properties` | Projet SonarQube à la racine, avec `sonar: true` |
| Baseline CI | Projet uv, `deepilot`, `GET /api/v1/health`, Dockerfiles. Pas de routes métier |

Ne pas générer de logique métier, de déploiement Helm, de migration réelle, de
scopes dans `auth-service` ou d'intégration dans un autre dépôt sans demande
explicite. Les callers CI/CD et la baseline qu'ils exigent font partie de cette
skill.

## Workflow

```
- [ ] Phase 0 — Prérequis New Age
- [ ] Phase 1 — Compréhension métier
- [ ] Phase 2 — Questions d'approfondissement
- [ ] Phase 3 — Inspection obligatoire de l'écosystème
- [ ] Phase 4 — Conception technique par la skill
- [ ] Phase 5 — Synthèse + validation explicite
- [ ] Phase 6 — Génération du dépôt, des documents et du CI/CD
- [ ] Phase 7 — Contrôles
```

Ne jamais écrire de fichiers avant validation de la Phase 5.

---

## Phase 0 — Prérequis

Confirmer :

1. Il s'agit d'un **module métier New Age**, pas d'une fondation ou d'un package UI.
2. Si l'objectif est **uniquement maquettes / parcours UI** (pas de backend pour
   l'instant) → arrêter et exécuter **`design-module`** à la place.
3. Le nom métier du module. Proposer le `module_id` snake_case ; ne pas exiger que
   l'utilisateur le fournisse.
4. Le chemin du dépôt cible, ou proposer un nom sans créer de nouveau dépôt avant
   approbation explicite.
5. Les dépôts `contracts`, `auth-service` et `platform-api` sont accessibles.

Avant de modifier un module existant, lire son `docs/module.yaml`.

---

## Phase 1 — Compréhension métier

Faire décrire, sans jargon technique :

- le problème actuel et le résultat attendu ;
- les personnes concernées et ce qu'elles cherchent à accomplir ;
- les principaux parcours ;
- les informations manipulées dans le vocabulaire métier ;
- l'origine connue de ces informations ;
- le périmètre attendu et ce qui en est exclu ;
- les contraintes importantes : volume, délai, confidentialité, usage hors ligne,
  import/export ou systèmes existants.

Réutiliser toute information déjà donnée. Ne pas dérouler un questionnaire
exhaustif si le prompt est suffisant.

---

## Phase 2 — Questions d'approfondissement

Poser des questions adaptatives uniquement sur les ambiguïtés fonctionnelles :

- qui crée, consulte, modifie, valide ou supprime quoi ;
- règles et exceptions métier ;
- déroulement des parcours et états visibles ;
- fréquence, fraîcheur et volume attendus ;
- résultat minimal permettant de considérer le module utile.

Ne pas demander :

- « quelles données le module possède-t-il ? » ;
- les tables, DTO, routes, méthodes HTTP ou préfixes ;
- les scopes, JWT, M2M ou choix de framework ;
- quel service technique doit fournir une donnée.

Ces réponses relèvent des Phases 3 et 4.

---

## Phase 3 — Inspection obligatoire de l'écosystème

Inspecter le code et la documentation dans l'ordre suivant.

### 3.1 `contracts`

- contrats core/auth réutilisables ;
- types d'identifiants, pagination et erreurs ;
- validation JWT utilisateur et dépendances FastAPI disponibles ;
- template `docs/module-contract.TEMPLATE.yaml`.

### 3.2 `auth-service`

- flux d'identité utilisateur existants ;
- scopes actuels et rôles pertinents ;
- support d'identité module/M2M si le besoin l'exige ;
- contraintes d'intégration réellement implémentées.

Supposer que les utilisateurs viennent de `auth-service`, sauf exigence contraire
explicitement donnée. Ne proposer aucun second système d'identité.

### 3.3 `platform-api`

- domaines, routes `/api/v1`, schémas et opérations déjà disponibles ;
- données core utiles au module ;
- scopes et modes d'appel requis ;
- manques éventuels entre le besoin métier et l'API existante.

Toute donnée core existante doit rester propriété de `platform-api` et être
consommée via HTTP avec un identifiant stable. Le client reprend le préfixe
`/api/v1` publié par platform-api. `PLATFORM_API_BASE_URL` est l'origine.
Une lecture catalogue est `GET {PLATFORM_API_BASE_URL}/api/v1/contents/music`.
Si `platform-api` ne fournit pas encore l'opération nécessaire, documenter une
évolution proposée de `platform-api` ; ne pas contourner par SQL ni dupliquer
la donnée maîtresse.

### 3.4 Autre module explicitement cité

Uniquement si le prompt initial nomme un autre module :

1. lire son `docs/module.yaml` ;
2. vérifier ses APIs et données possédées ;
3. documenter l'appel HTTP sur le `/api/v1` de ce module et les identifiants stables nécessaires.

Si aucun autre module n'est cité, ne pas explorer les modules existants. Une
dépendance potentielle peut être proposée, clairement marquée « à confirmer ».

---

## Phase 4 — Conception technique par la skill

À partir du besoin métier et de l'inspection, produire une recommandation. La
skill décide et explique :

1. **Frontières**
   - données possédées par le module ;
   - références UUID vers auth/core/autres modules ;
   - données lues depuis `platform-api` et contrats réutilisés ;
   - accès interdits et absence de FK SQL inter-services.
2. **Architecture**
   - backend, frontend de production éventuel, stockage et clients HTTP ;
   - couches figées `api → services → repositories`, appels sortants dans `clients`, plus `core`, `db`, `models`, `schemas` ;
   - UI du module = `frontend/` selon le squelette figé, ou API seule si le produit n'a pas d'UI. `play` n'est pas la coque du module.
3. **Surface**
   - groupes API avec `prefix`, `purpose`, `actors`, `access`, `source` et
     `downstream` si nécessaire ;
   - routes UI avec `path`, `purpose`, `actors`, `api_groups` et `source` ;
   - pagination des listes et comportements d'erreur importants.
4. **Identité et autorisation**
   - JWT utilisateur via `auth-service` et validation via `deepidoo-contracts` ;
   - scopes actuels proposés, rôles et besoins M2M ;
   - cas autorisés et interdits à tester.
5. **Plan**
   - étapes d'implémentation ordonnées ;
   - évolutions requises dans un dépôt fondation, avec blast radius explicite ;
   - risques, hypothèses et questions restantes ;
   - stratégie de tests et critères d'acceptation.
6. **CI/CD**
   - profil `wire-module-cicd` : API seule, ou API plus `frontend/` ;
   - noms d'images GHCR `<module-id>-backend` et, si un frontend est retenu,
     `<module-id>-frontend` (tirets, pas d'underscores) ;
   - `promote_service_id` aligné sur le nom d'image backend, sauf raison écrite
     dans `technical-design.md`.

Ne demander une décision technique à l'utilisateur que si plusieurs options ont
un impact produit réel ou si une hypothèse ne peut pas être vérifiée dans les
dépôts. Sinon, recommander et justifier.

---

## Phase 5 — Synthèse et validation

```markdown
## Récap module — [module_id]

**Objectif :** …
**Utilisateurs et parcours :** …
**Dans / hors périmètre :** …

### Réutilisation New Age
- contracts : …
- auth-service : …
- platform-api : …
- autre module explicitement cité : …

### Recommandation technique
- données module / références plateforme : …
- API / frontend : …
- identité / autorisation : …
- évolutions externes requises : …

### CI/CD
- profil : API seule, ou API + `frontend/`
- images : `<module-id>-backend` / `<module-id>-frontend` si retenu
- `promote_service_id` : …
- `sonar: true` avec `sonar-project.properties` à la racine

### Génération proposée
- arborescence minimale : …
- README.md
- docs/module.yaml
- docs/technical-design.md
- .cursor/rules/module-boundary.mdc
- `.github/workflows/ci.yml` et `preview.yml`
- baseline CI (uv, deepilot, `/health`, Dockerfiles)
- `sonar-project.properties`

### Hypothèses / risques
- …
```

Demander explicitement :

_« Valides-tu ce récap et cette architecture ? Je génère le squelette, les
documents et le CI/CD du module. »_

---

## Phase 6 — Génération

Après validation seulement :

### 6.1 Structure minimale

Créer uniquement les dossiers retenus et leurs fichiers structurants minimaux.
Par défaut :

```text
{module-repo}/
├── .cursor/rules/module-boundary.mdc
├── .github/workflows/
│   ├── ci.yml
│   └── preview.yml
├── docs/
│   ├── module.yaml
│   └── technical-design.md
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
│   └── pyproject.toml
├── sonar-project.properties
└── README.md
```

Ajouter `frontend/` uniquement si la recommandation validée retient un
frontend propre au module, avec `src/layouts/AppShell.vue`,
`src/views/HomeView.vue` et `src/assets/theme.css`. Un dossier produit
supplémentaire (`app/worker/` pour Celery) est permis. Les noms de couches
figés ne se renomment pas.

Pas de routes métier ni d'écrans produit. La baseline exigée par le pipeline
(projet uv, `GET /api/v1/health`, Dockerfiles, callers) est générée ici. Les écrans
Vue restent hors de cette étape.

### 6.2 `docs/module.yaml`

1. Copier le template contracts → `{module}/docs/module.yaml` et remplir.
2. Chaque groupe API doit déclarer `prefix`, `purpose`, `actors`, `access`,
   `source` et `downstream` si nécessaire.
3. Chaque route frontend doit déclarer `path`, `purpose`, `actors`,
   `api_groups` et `source`.
4. Distinguer honnêtement `current_state` et `target_state` lorsque
   l'implémentation n'existe pas encore. Un nouveau squelette n'est pas une
   fonctionnalité livrée.

Ne pas stocker le contrat rempli dans `contracts`.

### 6.3 `docs/technical-design.md`

Inclure :

1. contexte, objectifs, non-objectifs et parcours ;
2. constat de l'inspection `contracts` → `auth-service` → `platform-api` ;
3. matrice des données :
   - donnée/agrégat ;
   - propriétaire ;
   - source/API ;
   - stockage local éventuel ;
   - identifiant de référence ;
   - règles de synchronisation ou de cache ;
4. architecture et responsabilités des dossiers ;
5. groupes API et routes UI proposés ;
6. flux d'identité, scopes, rôles et M2M ;
7. dépendances sortantes, timeouts et erreurs typées ;
8. étapes d'implémentation ;
9. tests, critères d'acceptation, risques et décisions ouvertes.

La propriété des données est décidée ici par analyse :

- identité et données utilisateur → `auth-service`, sauf preuve contraire ;
- données core existantes → `platform-api` via HTTP ;
- données spécifiques à la capacité → module ;
- contrat transversal stable → candidat `contracts`, avec changement versionné.

### 6.4 README et règle

- `README.md` : objectif, utilisateurs, architecture résumée, structure,
  dépendances New Age et liens vers les deux documents.
- `module-boundary.mdc` (`alwaysApply: true`) : objectif, données possédées,
  données référencées, dépendances autorisées, interdits, scopes et rôle du
  frontend.

### 6.5 CI/CD

Dans la même génération, exécuter **`wire-module-cicd`** phases 0 à 6, plus le
caller preview dans le dépôt du module. Ne pas renvoyer l'utilisateur vers
`/wire-module-cicd` pour un dépôt qui vient d'être créé. Ne pas recopier les
corps de workflows : les pins, les secrets et les règles de cette skill font
foi, y compris le tag courant de `service.yml` et `preview.yml`.

Avant d'écrire les workflows, demander la confirmation que les secrets dépôt
`SCHEMAS_READ_TOKEN` et `HELM_CHARTS_TOKEN` existent. Ne pas créer les tokens et
ne pas en accepter la valeur.

Le caller CI a un seul job, `ci`. Il passe `SCHEMAS_READ_TOKEN`, `SONAR_TOKEN`
et `HELM_CHARTS_TOKEN` par leur nom. `secrets: inherit` est interdit : Semgrep
bloque le job security. `sonar: true` et `sonar-project.properties` à la racine
du dépôt vont dans le même commit. Sans ce fichier, le job sonar échoue sur
`test -f sonar-project.properties`. `working_directory` vaut `backend`. Si
`frontend/` est retenu, poser `frontend_app: true` et
`frontend_image_name`. Le répertoire UI par défaut est `frontend`. Le caller
preview a un seul job, `preview`, et passe `contracts_read_token`.

Ne pas modifier `helm-charts` ici. Les charts, l'ApplicationSet et les values
restent la suite optionnelle.

---

## Phase 7 — Contrôles

- [ ] Questions initiales formulées en langage métier.
- [ ] Inspection effectuée dans l'ordre `contracts` → `auth-service` → `platform-api`.
- [ ] Aucun autre module inspecté sans mention explicite dans le prompt initial.
- [ ] Données auth attribuées à `auth-service` par défaut.
- [ ] Données core consommées via `platform-api`, sans duplication maîtresse.
- [ ] Chaque client vers un autre service New Age préfixe le chemin par `/api/v1`. L'URL de base est l'origine. Le chemin et la méthode sont ceux du service appelé. `downstream` reprend ce chemin.
- [ ] `module.yaml` conforme au template et honnête sur l'état courant.
- [ ] `technical-design.md` contient propriété, réutilisation, architecture et plan.
- [ ] Structure minimale cohérente avec la recommandation validée.
- [ ] `.github/workflows/ci.yml` appelle `service.yml` avec un job `ci` et les trois secrets nommés. Pas de `secrets: inherit`.
- [ ] `sonar-project.properties` est à la racine dans le même commit que `sonar: true`.
- [ ] `.github/workflows/preview.yml` appelle `preview.yml` avec un job `preview`.
- [ ] La baseline CI (uv, deepilot, `GET /api/v1/health` sans base, Dockerfiles) est présente, sans route métier.
- [ ] L'arborescence est celle de MODULE-SKELETON.md : couches plurielles sous `backend/app`, `alembic/` à côté de `app`, `frontend/` seulement s'il y a une UI. `design_mode` est `null` ou `frontend_only`.
- [ ] Les pins Python et npm sont ceux du squelette (hatchling, Ruff `E,F,I,UP,B,SIM`, contracts v0.5.0, deepilot v0.2.0, Deesplay 1.2.1). Le caller ne pose pas `frontend_working_directory`, `frontend_context` ni `telemetry_path`.
- [ ] Aucun secret, chart Helm ou permission externe généré. `helm-charts` n'est pas modifié.

## Suite optionnelle

- [ ] Créer le repo Git + clone workspace
- [ ] Enregistrer scopes / module identity dans `auth-service`
- [ ] Implémenter le backend selon `docs/technical-design.md`
- [ ] Implémenter `frontend/` si retenu
- [ ] Dépendance `deepidoo-contracts[auth,fastapi]` en **`>= 0.5.0`**
- [ ] Le point d'entrée FastAPI importe `protect_openapi_docs` depuis `deepidoo_contracts.openapi_docs` et l'appelle. Pas de copie locale. `OPENAPI_DOCS_USERNAME` et `OPENAPI_DOCS_PASSWORD` viennent du secret de déploiement
- [ ] Entrée Helm dans `helm-charts` si déploiement New Age (`wire-module-cicd` phases 7 à 9) : migrate vague 1, seed vague 2, application vague 3, en preview, preproduction et production
- [ ] Intégration `play` si elle a été validée

## Anti-patterns

- ❌ Demander à l'utilisateur de définir tables, routes ou ownership
- ❌ Sauter l'inspection des trois fondations New Age
- ❌ Scanner tous les modules « au cas où »
- ❌ Copier localement une donnée maîtresse de `platform-api`
- ❌ Créer un second système d'identité utilisateur
- ❌ Feature folder dans playdoo par défaut
- ❌ Contrat rempli dans `contracts`
- ❌ Scopes inventés sans passage auth-service
- ❌ Générer du code métier avant validation
- ❌ Présenter la cible comme déjà implémentée
- ❌ Créer le module sans `.github/workflows/ci.yml`
- ❌ Laisser le CI/CD pour un passage `/wire-module-cicd` ultérieur
- ❌ `secrets: inherit` dans un caller
- ❌ `sonar: true` sans `sonar-project.properties` à la racine
- ❌ Dossier `frontend-web/` ou paquet Python `src/<service>/` pour un service
- ❌ Préfixe autre que `/api/v1`, ou une sonde autre que `GET /api/v1/health`
- ❌ Appeler platform-api, auth-service, scheduler ou un module sur un chemin `/v1/...`
- ❌ Couches au singulier (`model`, `schema`, `service`, `repository`) ou Alembic ailleurs que dans `backend/alembic/`
- ❌ Caller qui redéfinit `frontend_working_directory`, `frontend_context` ou `telemetry_path`
- ❌ Deesplay en `file:` ou en commit Git, Yarn, ou un second design system hors Vitamin de deepipush
- ❌ Une application Helm sur une vague antérieure au seed (migrate 1, seed 2, application 3)
- ❌ Copier `protect_openapi_docs` dans le module (`app/core/openapi_docs.py`)

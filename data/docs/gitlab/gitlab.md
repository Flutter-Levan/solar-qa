# Optimize CI/CD GitLab Pipeline

## Overview

Refactored the monolithic `.gitlab-ci.yml` (~350 lines) into smaller files per environment, using `include` to import them. Also optimized the pipeline with **selective deployment** (only deploy what changed) and smarter **caching**.

## New File Structure

```
.gitlab-ci.yml                    # Root file - shared config + includes
.gitlab/ci/
  ├── staging.yml                 # Staging 1 (configurable via STAGING_BRANCH variable)
  ├── staging2.yml                # Staging 2 (configurable via STAGING2_BRANCH variable)
  ├── staging3.yml                # Staging 3 (configurable via STAGING3_BRANCH variable)
  ├── staging4.yml                # Staging 4 (configurable via STAGING4_BRANCH variable)
  └── production.yml              # Production (tags + master)
```

### `.gitlab-ci.yml` (after optimization)

```yaml
include:
  - local: '.gitlab/ci/staging.yml'
  - local: '.gitlab/ci/staging2.yml'
  - local: '.gitlab/ci/staging3.yml'
  - local: '.gitlab/ci/staging4.yml'
  - local: '.gitlab/ci/production.yml'
```

Only keeps shared config (image, stages, cache, before_script) and uses `include` to load separate CI files.

---

## Key Changes

### 1. Split files by environment

**Before:** All jobs in a single `.gitlab-ci.yml` (~350 lines).

**After:** Each environment has its own file in `.gitlab/ci/`, easier to manage and maintain.

### 2. Selective Deployment (Only deploy what changed)

**Before:** Each staging environment ran a single job that deployed **everything** (hosting + functions + firestore + storage) on every push.

**After:** Split into 4 separate jobs per environment, each only runs when relevant files change:

| Job | Runs when changed | Deploy |
|---|---|---|
| `hosting` | `packages/assets/**/*`, `packages/scripttag/**/*`, `package.json`, `yarn.lock` | Firebase Hosting |
| `functions` | `packages/functions/**/*`, `package.json`, `yarn.lock`, `firebase.json` | Firebase Functions |
| `firestore` | `firestore.rules`, `firestore.indexes.json` | Firestore Rules & Indexes |
| `storage` | `storage.rules` | Storage Rules |

Example for staging:
```yaml
deploy-firebase:staging:hosting:
  rules:
    - if: $CI_COMMIT_BRANCH == $STAGING_BRANCH
      changes:
        - packages/assets/**/*
        - packages/scripttag/**/*

deploy-firebase:staging:functions:
  rules:
    - if: $CI_COMMIT_BRANCH == $STAGING_BRANCH
      changes:
        - packages/functions/**/*
        - firebase.json
```

**Benefits:**
- Frontend-only changes -> only deploy hosting, skip functions
- Firestore rules changes -> only deploy firestore, skip everything else
- Reduces pipeline time and saves CI minutes

### 3. Smarter caching

**Before:** Cache only stored `.yarn-cache/` at the global level.

**After:** Cache keyed by `yarn.lock` hash + per-environment prefix, also caches `node_modules/`:

```yaml
cache:
  key:
    files:
      - yarn.lock        # Cache key based on yarn.lock content
    prefix: staging      # Separate prefix per environment
  paths:
    - .yarn-cache/
    - node_modules/
    - packages/*/node_modules/
  policy: pull           # Regular jobs only pull cache
```

Added a dedicated `build-cache` job with `pull-push` policy to update the cache:

```yaml
build-cache:staging:
  cache:
    policy: pull-push    # This job writes new cache when yarn.lock changes
  script:
    - yarn install --token $NPM_TOKEN --cache-folder .yarn-cache --frozen-lockfile
```

**Benefits:**
- Caching `node_modules/` makes `--prefer-offline` work effectively
- Environments don't overwrite each other's cache (thanks to separate prefix)
- Only `build-cache` job writes cache -> reduces cache upload time

### 4. Use `--frozen-lockfile` and `--prefer-offline`

**Before:** `yarn install --token $NPM_TOKEN --cache-folder .yarn-cache`

**After:** `yarn install --token $NPM_TOKEN --cache-folder .yarn-cache --frozen-lockfile --prefer-offline`

- `--frozen-lockfile`: Ensures `yarn.lock` is not modified during CI (fails if lockfile doesn't match)
- `--prefer-offline`: Prefers local cache, only fetches from registry when needed

### 5. Use heredoc instead of multiple echo commands

**Before:**
```yaml
- echo VITE_SHOPIFY_API_KEY=$STAGING_SHOPIFY_API_KEY >> packages/assets/.env.production
- echo VITE_FIREBASE_API_KEY=$STAGING_FIREBASE_API_KEY >> packages/assets/.env.production
# ... 10+ echo lines
```

**After:**
```yaml
- |
  cat >> packages/assets/.env.production << EOF
  VITE_SHOPIFY_API_KEY=$STAGING_SHOPIFY_API_KEY
  VITE_FIREBASE_API_KEY=$STAGING_FIREBASE_API_KEY
  ...
  EOF
```

Cleaner code, easier to read and maintain.

### 6. Production jobs also split

**Before:** 1 job `production` deploying everything: `--only firestore,functions,storage`.

**After:** Split into separate jobs:

| Job | Trigger | Deploy |
|---|---|---|
| `production:build` | Tag (not `[deploy-only]`) | Build assets -> artifacts |
| `production:functions` | Tag + changes in `packages/functions/**/*` | Functions only |
| `production:firestore` | Tag + changes in `firestore.rules`, `firestore.indexes.json` | Firestore only |
| `production:storage` | Tag + changes in `storage.rules` | Storage only |
| `production_only_functions` | Master + `[deploy-functions]` in commit title | Functions only |
| `deploy-shopify-extension:production` | Master + `[deploy-extensions]` | Shopify Extensions |
| `push-react-artifacts:production` | Tag | Push artifacts to separate repo |
| `deploy-react:production` | Tag | Deploy hosting from artifacts |
| `deploy-cloudflare-cdn:production` | Tag | Deploy scripttag to Cloudflare CDN |

### 7. Use variables to manage branches

Each staging environment defines its branch via a variable:

```yaml
.staging_branch:
  variables:
    STAGING_BRANCH: feat/enhance-box-bundle
```

To switch a staging branch, just change 1 line instead of searching through a large file.

---

## How to Change Staging Branch

To change the deploy branch for a staging environment, update the `STAGING_BRANCH` variable in the corresponding file:

```yaml
# .gitlab/ci/staging.yml
.staging_branch:
  variables:
    STAGING_BRANCH: your-new-branch   # <-- Change here
```

Same for `staging2.yml`, `staging3.yml`, `staging4.yml`.

---

## Pipeline Stages

```
deploy -> deploy-cloudflare-cdn -> push-react-artifact -> deploy-react -> deploy-shopify-extension
```

| Stage | Description |
|---|---|
| `deploy` | Build + deploy Firebase (hosting/functions/firestore/storage) |
| `deploy-cloudflare-cdn` | Deploy scripttag to Cloudflare Pages (production only) |
| `push-react-artifact` | Push static assets to artifacts repo (production only) |
| `deploy-react` | Deploy hosting from artifacts repo (production only) |
| `deploy-shopify-extension` | Deploy Shopify extensions (production only) |

---

## Updated `firebase.json` - Functions ignore

Updated the ignore list when deploying Firebase Functions to reduce upload size:

**Before:**
```json
"ignore": ["src/", "test/", "node_modules/"]
```

**After:**
```json
"ignore": ["node_modules", ".env*", "src", "test", "firebase-debug.log", "*.map"]
```

New ignore patterns added:

| Pattern | Purpose |
|---|---|
| `.env*` | Prevent uploading env files (containing secrets) to Cloud Functions |
| `firebase-debug.log` | Unnecessary debug log file |
| `*.map` | Source map files, reduces deploy size |

Removed trailing slashes (`src/` -> `src`, `node_modules/` -> `node_modules`) to match more accurately per Firebase convention.

---

## Optimized Build Scripts (`package.json`)

### Root `package.json` - `predeploy` command

**Before:** Sequential build (assets -> functions -> scripttag -> changelog):
```json
"predeploy": "yarn workspace @avada/assets run production && yarn workspace @avada/functions run production && npm --prefix packages/scripttag/ run webpack && npm run changelog-to-html"
```

**After:** Parallel build of assets + scripttag using `concurrently`, removed functions build (functions now deployed in a separate CI job):
```json
"predeploy": "concurrently \"yarn workspace @avada/assets run production\" \"npm --prefix packages/scripttag/ run webpack\" && npm run changelog-to-html"
```

Changes:
- **Removed `yarn workspace @avada/functions run production`** from predeploy — functions are now deployed separately in the CI pipeline, no longer need to be built together with hosting
- **Using `concurrently`** to build assets and scripttag in parallel instead of sequentially (`&&`), reducing build time

### `packages/assets/package.json` - `production` command

**Before:** Sequential build of embed and standalone:
```json
"production": "npm run production:embed && npm run production:standalone"
```

**After:** Parallel build of both:
```json
"production": "npx concurrently \"npm run production:embed\" \"npm run production:standalone\""
```

The embed and standalone builds are independent of each other, so they can run concurrently, reducing ~50% of assets build time.

---

## Optimized Vite Build (`packages/assets/vite.config.js`)

Added `manualChunks` to split vendor libraries into separate chunks:

```js
rollupOptions: {
  output: {
    manualChunks: {
      'vendor-react': ['react', 'react-dom', 'react-router-dom'],
      'vendor-polaris': ['@shopify/polaris'],
      'vendor-polaris-icons': ['@shopify/polaris-icons'],
      'vendor-firebase': ['firebase/app', 'firebase/firestore', 'firebase/auth']
    }
  }
}
```

| Chunk | Libraries | Purpose |
|---|---|---|
| `vendor-react` | react, react-dom, react-router-dom | Core React runtime |
| `vendor-polaris` | @shopify/polaris | Shopify UI components |
| `vendor-polaris-icons` | @shopify/polaris-icons | Polaris icon set (large file) |
| `vendor-firebase` | firebase/app, firebase/firestore, firebase/auth | Firebase SDK |

**Benefits:**
- Vendor libraries rarely change -> long-term browser caching, users don't need to re-download on each deploy
- Separated `polaris-icons` because it's very large, avoids bundling into the main chunk
- Reduces main chunk size (app code), improving initial load time

---

## Summary

| | Before | After |
|---|---|---|
| File structure | 1 file ~350 lines | 6 files, ~130-250 lines each |
| Deploy staging | Deploy everything on every push | Only deploy what changed |
| Deploy production | 1 job deploys all | Separate jobs for functions/firestore/storage/hosting |
| Cache | Global, only `.yarn-cache` | Per-environment, caches `node_modules` too |
| Env vars | Multiple separate `echo` commands | Clean heredoc syntax |
| Switch staging branch | Search through large file | Change 1 variable |
| Yarn install | No frozen lockfile | `--frozen-lockfile --prefer-offline` |
| Build scripts | Sequential | Parallel using `concurrently` |
| Vite chunks | 1 large bundle | Split vendor chunks (react, polaris, firebase) |
| Functions upload | ~65 MB (includes `.env*`, `*.map`, logs) | Significantly reduced by ignoring `.env*`, `*.map`, `firebase-debug.log` |

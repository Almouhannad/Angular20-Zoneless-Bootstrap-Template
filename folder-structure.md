# Project Structure (Angular 20)

This README documents the recommended `/src` layout for an Angular 20 app using **standalone components** and a **route‑first, feature‑oriented** architecture. It’s designed to scale from small apps to large, multi‑team projects.

---

## TL;DR
- Organize by **feature/domain**, not by type.
- Prefer **standalone** components/pipes/directives (no NgModules for app code).
- **Lazy‑load** features via routing.
- `core/` = singletons and cross‑cutting services (no UI).
- `shared/` = dumb, dependency‑light, reusable UI and utilities.
- Keep **state close** to where it’s used; lift to `core/state/` only if global.
- Colocate component **TS + template + styles + tests**.

---

## Directory layout

```
/src
  /app
    app.config.ts            # app‑wide providers & bootstrap config
    app.routes.ts            # root routes (compose child routes; lazy load features)

    /core                    # singletons used app‑wide (no UI components)
      http/
        auth.interceptor.ts
      guards/
      services/
      state/                 # truly global signals/stores (rare)
      tokens.ts

    /shared                  # stateless, dependency‑light, reusable pieces
      ui/                    # presentational components only
        button/
          button.ts
          button.ng.html
          button.scss
          button.spec.ts
      pipes/
      directives/
      utils/
      models/

    /features                # one folder per domain/route
      users/
        users.routes.ts      # child routes for this feature
        pages/               # routed (smart) components
          users-list/
            users-list.ts
            users-list.ng.html
            users-list.scss
            users-list.spec.ts
          user-details/
            user-details.ts
            user-details.ng.html
            user-details.scss
        components/          # feature-scoped presentational components
          user-card/
            user-card.ts
            user-card.ng.html
            user-card.scss
        data-access/         # API clients, repositories, data mappers
          users.api.ts
          users.models.ts
        state/               # feature signals/stores
          users.store.ts
        testing/             # builders, fixtures, mocks for this feature

    /environments            # if using file replacements
      environment.ts
      environment.prod.ts

  main.ts
  index.html
  styles.scss
```

> **Small apps** can start without `core/` and `shared/`. Add them when duplication or cross‑cutting needs appear.

---

## Why this structure?
- **Discoverability:** Everything for a domain (routes, pages, UI, state, API) lives together.
- **Performance:** Lazy routes split features into separate chunks.
- **Isolation:** `shared/` is dependency‑light; `core/` houses singletons; features don’t import each other directly.
- **Testability:** Co‑location encourages focused unit tests and feature‑level fixtures.

---

## Routing

**`/src/app/app.routes.ts`** (compose feature routes, lazy load by default):
```ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'users',
    loadChildren: () => import('./features/users/users.routes')
      .then(m => m.USER_ROUTES),
  },
  { path: '', redirectTo: 'users', pathMatch: 'full' },
  { path: '**', redirectTo: 'users' }
];
```

**`/src/app/features/users/users.routes.ts`**:
```ts
import { Routes } from '@angular/router';
import { UsersListComponent } from './pages/users-list/users-list';

export const USER_ROUTES: Routes = [
  { path: '', component: UsersListComponent },
  {
    path: ':id',
    loadComponent: () => import('./pages/user-details/user-details')
      .then(c => c.UserDetailsComponent)
  }
];
```

**Guidelines**
- Define a `*.routes.ts` per feature.
- Use `loadChildren` for feature bundles; `loadComponent` for leaf pages.
- Keep redirects and catch‑alls (`**`) at the app level.

---

## Core vs Shared

**`core/`** (injectables only)
- HTTP interceptors
- App‑level guards/resolvers
- Global services (config, logging, auth)
- Global tokens and *rare* global state under `core/state/`

**Rules:**
- No components, directives, or pipes in `core/`.
- `core/` may depend on nothing from `features/` or `shared/ui`.

**`shared/`** (reusable and dumb)
- Presentational UI components (`shared/ui/...`)
- Pure pipes & attribute directives
- Utilities, models, and light helpers

**Rules:**
- No feature‑specific logic, no API calls, no app state.
- Keep inputs/outputs explicit; avoid service injections unless purely presentational (e.g. `NgIf`/`NgFor` wrappers are fine).

---

## Feature anatomy

A typical feature contains:
- `pages/` — routed, stateful components coordinating data and navigation.
- `components/` — presentational, feature‑scoped UI.
- `data-access/` — HTTP clients, repositories, DTO⇄model mappers.
- `state/` — feature stores/signals. Export **public API** via functions/selectors, not internal details.
- `testing/` — builders/fixtures/mocks close to where they’re used.

**Imports:**
- Pages may import `data-access`, `state`, and feature `components`.
- `components/` should not import `data-access` or feature `state` directly.

---

## Naming conventions

- Prefer clear, purpose‑first filenames: `users.store.ts`, `users.api.ts`, `auth.interceptor.ts`.
- Co‑locate files: `my-card.ts`, `my-card.ng.html`, `my-card.scss`, `my-card.spec.ts`.
- Keep selectors and route names stable; avoid renaming folders casually.

---

## State management

- Default to **Angular signals** or light stores colocated with the feature.
- Lift state to `core/state/` only when multiple features share it.
- Keep effects (async workflows) next to the store that triggers them.
- Expose read APIs (selectors/computed) and write APIs (methods) intentionally.

---

## Testing strategy

- **Unit:** colocated `*.spec.ts` next to source files.
- **Feature/integration:** test routed pages and stores in the feature.
- **Mocks/fixtures:** `features/<domain>/testing/` and reuse across that feature.

---

## Environments

If using file replacements:
- `environments/environment.ts` (dev defaults)
- `environments/environment.prod.ts` (production overrides)

Prefer runtime config (e.g., `<script>window.__APP_CONFIG__</script>`) for values that change without rebuilds.

---

## Nx / monorepo mapping (optional)

This structure maps directly to Nx library types:
- `libs/<domain>/feature-*` ↔ `features/<domain>/pages`
- `libs/<domain>/data-access` ↔ `features/<domain>/data-access`
- `libs/<domain>/ui` ↔ `shared/ui` or `features/<domain>/components`
- `libs/<domain>/util` ↔ `shared/utils`

Use enforced boundaries to prevent cross‑feature imports.

---

## Getting started checklist

1. Create a feature folder under `app/features/<domain>`.
2. Add `*.routes.ts` with the feature’s routes.
3. Create your first `pages/` component and lazy‑load it from `app.routes.ts`.
4. Add `data-access/` service for API calls and `state/` store if needed.
5. Build presentational pieces in `shared/ui` or `features/<domain>/components`.
6. Write unit tests next to each file; add feature fixtures under `testing/`.

---

## Example commands

```bash
# Generate a standalone component (Angular CLI)
ng g component app/features/users/pages/users-list --standalone --inline-style=false --inline-template=false

# Generate a directive/pipe in shared
ng g directive app/shared/directives/auto-focus --standalone
ng g pipe app/shared/pipes/currency-symbol --standalone
```

---

## FAQ

**Can I skip `core/` and `shared/` initially?** Yes—start simple and promote folders when patterns emerge.

**Do I need NgModules?** Not for app code in Angular 20; prefer standalone APIs. Use NgModules only when integrating legacy libraries that still require them.

**Where do global styles and assets go?** Keep global styles in `/src/styles.scss` and assets under `/src/assets`. Prefer component‑scoped styles for most UI.

**How do I handle barrels (`index.ts`)?** Keep them small and local; avoid giant app‑level barrels that obscure ownership.

---

Happy building! 🎯


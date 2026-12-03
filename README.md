# React Base Platform

A reusable frontend starter for React applications, organized as a **Modular Monolith**: one deployable single-page application whose code is split into an App layer, a Core layer, independent business Features and a business-free Shared layer.

The repository ships one reference feature, **Users** (list, search, filter, sort, pagination, create, update, delete), running against a development mock API (MSW). It shows the conventions new features should follow; it is not a required dependency of future projects.

> Status: architecture v1.0 baseline. Authentication is a development mock and there is no real backend integration yet. See [Known Limitations](#known-limitations).

## Tech Stack

| Concern           | Library (installed major)                                     |
| ----------------- | ------------------------------------------------------------- |
| UI framework      | React 19, Ant Design 6, SCSS Modules                          |
| Build             | Vite 8, TypeScript 6 (strict)                                 |
| Routing           | React Router 8, declarative mode (`BrowserRouter` / `Routes`) |
| Server state      | TanStack Query 5                                              |
| Client state      | Zustand 5 (auth/session only)                                 |
| HTTP              | Axios 1                                                       |
| Forms, validation | React Hook Form 7, Zod 4                                      |
| Mock API          | MSW 3 (browser worker in development, Node server in tests)   |
| Testing           | Vitest 5, React Testing Library 16, user-event 14, jsdom      |
| Code quality      | ESLint 10, Prettier 3, EditorConfig, Husky 9, lint-staged 17  |

Exact versions are in [package.json](package.json) and the lockfile.

## Prerequisites

- **Node.js** `^22.22.2`, `^24.15.0` or `>=26`. This is the intersection of the installed dependencies' `engines` ranges (jsdom, Vitest, React Router, lint-staged). Node 24 LTS is recommended. `package.json` does not enforce an `engines` field.
- **npm** 10 or later (the lockfile is npm's; verified with npm 11).
- Git (needed for the Husky pre-commit hook).

## Quick Start

The commands work the same in PowerShell, Command Prompt and POSIX shells.

```bash
npm ci          # install exactly what package-lock.json specifies
npm run dev     # start Vite on http://localhost:5173 with the mock API
```

Then, in the browser:

1. Open `http://localhost:5173`. You are redirected to `/login`.
2. Click **Mock Login** (development builds only).
3. Open **Users** in the sidebar (`/users`). 50 seeded users are listed.

Both the session and the mock data live in memory: **reloading the page signs you out and restores the 50 seeded users.**

## Environment Variables

Values are read at build time by Vite, validated at startup by [src/core/config/env.ts](src/core/config/env.ts), and embedded in the client bundle. **They are public configuration, never secrets.**

| Variable            | Purpose                                           | Example                     | Development (`.env.development`) | Production (`.env.production`)   |
| ------------------- | ------------------------------------------------- | --------------------------- | -------------------------------- | -------------------------------- |
| `VITE_APP_NAME`     | Application name shown in the UI                  | `React Base Platform`       | `React Base Platform`            | `React Base Platform`            |
| `VITE_API_BASE_URL` | API base URL, including `/api`; `http(s)` only    | `http://localhost:8080/api` | `http://localhost:8080/api`      | `https://api.example.com/api` ⚠️ |
| `VITE_API_TIMEOUT`  | HTTP timeout in milliseconds (positive integer)   | `10000`                     | `10000`                          | `10000`                          |
| `VITE_ENABLE_MOCK`  | `true` starts the MSW mock API (development only) | `true`                      | `true`                           | `false`                          |

⚠️ `https://api.example.com/api` is a placeholder. Set the real API origin before building for any environment.

- `.env.development` and `.env.production` are committed and contain only safe defaults. [.env.example](.env.example) lists the variable names.
- For personal overrides create `.env.development.local` (or `.env.local`). `*.local` files are git-ignored.
- `VITE_ENABLE_MOCK` has no effect in production builds: the mock is started only when `import.meta.env.DEV` is true.
- If a value is invalid, the app does not start (blank page) and the browser console shows `Invalid environment configuration` with the failing variable names.

## Scripts

| Command                | Purpose                                                   |
| ---------------------- | --------------------------------------------------------- |
| `npm run dev`          | Development server with HMR (and the mock API if enabled) |
| `npm run build`        | Type-check (`tsc -b`) and build to `dist/`                |
| `npm run preview`      | Serve `dist/` locally (verification only, not hosting)    |
| `npm run typecheck`    | TypeScript project build check                            |
| `npm run lint`         | ESLint                                                    |
| `npm run lint:fix`     | ESLint with automatic fixes                               |
| `npm run format`       | Prettier write                                            |
| `npm run format:check` | Prettier check                                            |
| `npm test`             | Run all tests once (Vitest)                               |
| `npm run test:watch`   | Vitest watch mode                                         |

The Husky pre-commit hook runs lint-staged (ESLint `--fix` and Prettier on staged files).

## Project Structure

```text
src/
├── app/            Composition root: providers, router + guards, layouts, navigation, global styles
├── core/           App-level capabilities: auth (store, session scope), http, config (env), error
├── features/
│   └── users/      Reference feature: api, components, hooks, pages, schemas, types, routes, index.ts
├── shared/
│   └── ui/         Business-free reusable UI (PageLoader)
└── main.tsx        Bootstrap: env, optional mock worker, error boundary, render
mocks/              MSW handlers, seed data, browser worker and Node server (development/test only)
tests/              Test setup and test-only helpers
docs/               Architecture, guides, feature documentation
public/             Static files; mockServiceWorker.js is generated by MSW (do not edit)
```

## Architecture Summary

| Layer    | May import                                       |
| -------- | ------------------------------------------------ |
| App      | Core, Shared, a feature's public `index.ts`      |
| Features | Their own files (relative imports), Core, Shared |
| Core     | Core, Shared                                     |
| Shared   | Shared only                                      |

- Features never import other features. The App layer composes feature routes from each feature's `index.ts`.
- Request flow: Page → feature hook (TanStack Query) → feature API function → Core Axios client → backend.
- State ownership: server data in TanStack Query, session in Zustand, applied list filters in the URL, form state in React Hook Form + Zod, the rest local.
- Rules are enforced by review and documentation, not by an automated dependency tool.

Details: [docs/architecture.md](docs/architecture.md).

## Testing

```bash
npm test
npm run test:watch
```

Tests run in jsdom with Vitest and React Testing Library. Only the network is mocked (MSW Node server); unhandled requests fail the test. No coverage provider is installed. See [docs/testing.md](docs/testing.md).

## Build, Preview and Deployment

```bash
npm run build
npm run preview   # http://localhost:4173
```

- `dist/` is a static site. Hosting must **fall back to `index.html` for unknown paths** so `BrowserRouter` deep links such as `/users?page=2` work.
- The app is built for the root path `/`. Hosting under a sub-path needs Vite `base` and router `basename` changes.
- `VITE_*` values are fixed at build time: build once per target environment.
- The backend must serve HTTPS, allow the frontend origin via CORS, accept `Authorization: Bearer` headers and enforce authorization itself.
- `dist/mockServiceWorker.js` is copied from `public/` but is never registered by a production build; it can be excluded from deployment.
- In production, **Mock Login is disabled** and there is no real login yet, so authenticated pages cannot be used. This is expected until a backend login flow is implemented.

No deployment pipeline is included.

## Known Limitations

- Development-only mock authentication; the session is in memory and is lost on reload. No real login, refresh token, persistence or role-based access.
- The mock API resets on reload and does not produce 403 or delete-409 responses.
- Tests run in jsdom only: no end-to-end, real-browser or visual tests, and no coverage report.
- The main JS chunk exceeds Vite's 500 kB warning threshold (about 280 kB gzip); no bundle splitting beyond route-level lazy loading has been tuned.
- Architecture rules are not enforced automatically.

## Documentation

| Document                                               | Content                                                  |
| ------------------------------------------------------ | -------------------------------------------------------- |
| [docs/architecture.md](docs/architecture.md)           | Layers, dependency rules, flows, decisions               |
| [docs/development-guide.md](docs/development-guide.md) | Setup, daily workflow, adding a feature, troubleshooting |
| [docs/testing.md](docs/testing.md)                     | Test setup, helpers, MSW, writing tests                  |
| [docs/features/users.md](docs/features/users.md)       | Users reference feature                                  |
| [docs/demo-guide.md](docs/demo-guide.md)               | 10–15 minute demo script                                 |
| [docs/handover.md](docs/handover.md)                   | Deliverables, verification, risks, next steps            |

To add a feature, start with [docs/development-guide.md](docs/development-guide.md#thêm-một-feature-mới).

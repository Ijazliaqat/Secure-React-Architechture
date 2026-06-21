# Frontend Architecture Guide

> Production-ready, scalable, and secure React architecture for a SaaS application,
> designed to be maintained by a large engineering team.

This document is the **single source of truth** for how we structure, build, secure,
and ship the frontend. Read it before contributing.

---

## 1. Guiding Principles

1. **Feature-first (domain-driven), not type-first.** Code that changes together lives
   together. A feature owns its components, hooks, API calls, state, and tests.
2. **Separation of concerns.** UI (presentation) ≠ application logic (hooks/services) ≠
   data access (API layer) ≠ domain types. Each layer depends only on layers below it.
3. **Dependency rule (clean architecture).** Imports flow *inward*: `features → shared
   (lib/components/hooks/utils) → config/types`. Shared code must **never** import from a
   feature. Features must **never** import from each other directly — they communicate
   through shared contracts or the app shell.
4. **Explicit public APIs.** Every feature exposes a single `index.ts` barrel. Importing
   from a feature's internals (`features/auth/api/authApi`) is forbidden by lint rules;
   import from `features/auth` instead.
5. **Secure by default.** Tokens are never in `localStorage`. All rendered HTML is
   sanitized. All external input is validated with a schema at the boundary.
6. **Typed end to end.** TypeScript `strict` mode. No `any` without an inline justification.

---

## 2. Recommended Stack & Why

| Concern | Choice | Why |
|---|---|---|
| Build tool | **Vite** | Fast HMR, native ESM, first-class TS, simple env handling. |
| Language | **TypeScript (strict)** | Compile-time safety is non-negotiable at team scale. |
| Routing | **React Router v6** | De-facto standard; data routers, nested layouts, loaders. |
| Server state | **TanStack Query** | Caching, dedupe, retries, background refetch. Removes 80% of manual state. |
| Client state | **Zustand** | Minimal boilerplate, no providers needed, easy to test. Use Redux Toolkit only if you need time-travel/middleware-heavy flows. |
| HTTP | **Axios** | Interceptors for auth refresh + error normalization. (`fetch` is fine too — we wrap it either way.) |
| Forms | **React Hook Form** | Uncontrolled, performant, minimal re-renders. |
| Validation | **Zod** | One schema → runtime validation **and** static types (`z.infer`). |
| Sanitization | **DOMPurify** | Defense against XSS when rendering user/HTML content. |
| Styling | **CSS Modules / Tailwind** | Scoped styles; pick one and standardize. Examples use CSS Modules. |
| Testing | **Vitest + React Testing Library + MSW** | Fast, Vite-native; MSW mocks the network at the boundary. |
| E2E | **Playwright** | Reliable cross-browser, great trace viewer. |
| Lint/format | **ESLint + Prettier** | Consistency enforced in CI and pre-commit. |
| Git hooks | **Husky + lint-staged + commitlint** | Fast, local feedback; conventional commits. |

---

## 3. Folder Tree

```
.
├── .github/
│   └── workflows/
│       └── ci.yml                  # Lint, type-check, test, build on every PR
├── .husky/                         # Git hooks (pre-commit, commit-msg)
├── public/                         # Static assets served as-is (favicon, robots.txt)
├── src/
│   ├── app/                        # App shell: composition root, top-level providers
│   │   ├── App.tsx                 # Renders the router; thin.
│   │   ├── AppProviders.tsx        # Composes QueryClient, Auth, Theme, ErrorBoundary
│   │   └── main.tsx                # ReactDOM entry point
│   │
│   ├── assets/                     # Images, fonts, icons imported by code
│   │   ├── fonts/
│   │   ├── icons/
│   │   └── images/
│   │
│   ├── components/                 # SHARED, reusable, app-agnostic UI (design system)
│   │   ├── ui/                     # Primitives: Button, Input, Modal, Spinner...
│   │   │   └── Button/
│   │   │       ├── Button.tsx
│   │   │       ├── Button.module.css
│   │   │       ├── Button.test.tsx
│   │   │       └── index.ts
│   │   └── feedback/               # ErrorBoundary, Toast, EmptyState...
│   │
│   ├── config/                     # Static config & validated environment
│   │   ├── env.ts                  # Parses & validates import.meta.env with Zod
│   │   └── constants.ts            # App-wide constants, query keys, enums
│   │
│   ├── features/                   # ⭐ DOMAIN MODULES — the heart of the app
│   │   ├── auth/
│   │   │   ├── api/                # authApi.ts — endpoints for this feature only
│   │   │   ├── components/         # LoginForm, SignupForm...
│   │   │   ├── context/            # AuthProvider, auth context
│   │   │   ├── hooks/              # useAuth, useLogin, useLogout
│   │   │   ├── schemas/            # Zod schemas (login, register)
│   │   │   ├── types.ts            # User, Role, AuthState, tokens
│   │   │   └── index.ts            # Public API of the feature (barrel)
│   │   ├── dashboard/
│   │   └── billing/
│   │
│   ├── hooks/                      # SHARED cross-cutting hooks (useDebounce, useMediaQuery)
│   │
│   ├── layouts/                    # Page chrome: AuthLayout, DashboardLayout, RootLayout
│   │
│   ├── lib/                        # SHARED infrastructure / adapters (no UI)
│   │   ├── http/                   # HTTP client, interceptors, error normalization
│   │   ├── logger/                 # Logging abstraction (console → Sentry in prod)
│   │   └── storage/                # tokenStorage (in-memory), safe storage wrappers
│   │
│   ├── providers/                  # SHARED React providers (Theme, QueryClient factory)
│   │
│   ├── routes/                     # Routing: route tree, guards, path constants
│   │   ├── paths.ts                # Centralized, typed route paths
│   │   ├── ProtectedRoute.tsx      # Auth gate
│   │   ├── RoleGuard.tsx           # RBAC gate
│   │   └── index.tsx               # createBrowserRouter route definitions
│   │
│   ├── store/                      # SHARED global client state (Zustand slices)
│   │   └── uiStore.ts              # Theme, sidebar, modals — NOT server data
│   │
│   ├── styles/                     # Global CSS, design tokens, resets
│   │   ├── tokens.css
│   │   └── globals.css
│   │
│   ├── test/                       # Test setup, render helpers, MSW handlers
│   │   ├── setup.ts
│   │   ├── test-utils.tsx          # Custom render with providers
│   │   └── server.ts               # MSW server
│   │
│   ├── types/                      # SHARED ambient & cross-feature types
│   │   ├── api.ts                  # ApiResponse<T>, Paginated<T>, ApiError
│   │   └── global.d.ts
│   │
│   └── utils/                      # SHARED pure helpers (formatDate, sanitize, cn)
│
├── .env.example                    # Documented env vars (no secrets committed)
├── .eslintrc.cjs / eslint.config.js
├── .prettierrc.json
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Why this layout

- **`features/` is where 90% of work happens.** New work = new folder under `features/`.
  Deleting a feature = deleting one folder. Onboarding = "go read your feature."
- **`components/` vs `features/*/components/`:** if it's reusable and domain-agnostic
  (Button, Modal), it's shared. If it knows about the domain (LoginForm knows about
  `User`), it belongs to the feature.
- **`lib/` vs `utils/`:** `lib/` holds *stateful infrastructure / adapters* (http, logger,
  storage). `utils/` holds *pure, side-effect-free functions*.
- **`store/` is for client state only.** Server data lives in TanStack Query's cache, never
  duplicated into a global store.

---

## 4. Naming Conventions & Coding Standards

| Thing | Convention | Example |
|---|---|---|
| Component files & folders | `PascalCase` | `LoginForm.tsx`, `Button/` |
| Hooks | `camelCase`, `use` prefix | `useAuth.ts` |
| Non-component TS files | `camelCase` | `authApi.ts`, `tokenStorage.ts` |
| Zod schemas | `*.schema.ts`, `xxxSchema` export | `loginSchema` |
| Types/interfaces | `PascalCase`, no `I` prefix | `User`, `AuthState` |
| Constants & enums | `SCREAMING_SNAKE_CASE` / `PascalCase` enum | `MAX_RETRIES`, `Role.Admin` |
| Test files | `*.test.tsx` next to source | `Button.test.tsx` |
| Barrels | `index.ts` per feature/component | re-exports public API |
| CSS Modules | `*.module.css` | `Button.module.css` |

**Standards**

- One component per file; co-locate its styles, tests, and `index.ts`.
- Prefer **named exports**. Default exports only for lazy-loaded route components.
- Keep components **presentational**; push logic into hooks/services.
- No business logic in JSX. No `fetch`/axios calls inside components — use a hook.
- Absolute imports via path alias `@/` (configured in `tsconfig`/Vite). No `../../../`.
- Functions do one thing. Files over ~250 lines are a smell — split them.
- Every exported function/hook gets a return type annotation.

---

## 5. Security Best Practices

### 5.1 Environment variables
- Only variables prefixed `VITE_` are exposed to the client — **everything in the bundle is
  public**. Never put secrets (API private keys, DB creds) in frontend env.
- Validate env at startup with Zod (`src/config/env.ts`). Fail fast on misconfiguration.
- Commit `.env.example` (documented, no values). Never commit `.env*` with real values.

### 5.2 Token storage & auth flow (the secure pattern)
- **Access token → in-memory only** (`lib/storage/tokenStorage.ts`). Lost on refresh — that
  is acceptable and intended; XSS cannot read it from JS-accessible storage.
- **Refresh token → `httpOnly`, `Secure`, `SameSite=Strict` cookie set by the server.** JS
  cannot read it, mitigating token theft via XSS.
- On app load / 401, call `POST /auth/refresh` (cookie sent automatically) to get a new
  access token. A single-flight refresh in the HTTP interceptor prevents stampedes.
- **Never** store JWTs in `localStorage`/`sessionStorage` — they're readable by any injected
  script.

```
Login → server sets httpOnly refresh cookie + returns short-lived access token (memory)
401   → interceptor calls /auth/refresh (cookie) → new access token → retry original request
Logout→ server clears cookie; client clears in-memory token + query cache
```

### 5.3 Route protection & RBAC
- `ProtectedRoute` gates on authentication; redirects to `/login` preserving intended path.
- `RoleGuard` gates on role/permission; renders 403 or redirects.
- **Client-side checks are UX, not security.** The server **must** re-authorize every
  request. Never trust roles decoded from a JWT on the client for actual authorization.

### 5.4 Input validation & sanitization
- Validate **all** external input (forms, URL params, API responses) with Zod at the
  boundary. Parse, don't assume.
- Sanitize any HTML you render with `dangerouslySetInnerHTML` using DOMPurify. Default:
  don't render raw HTML at all.

### 5.5 XSS prevention
- React escapes by default — keep it that way. Avoid `dangerouslySetInnerHTML`.
- Sanitize user-controlled URLs (`href`/`src`) — block `javascript:` schemes.
- Ship a strict **Content-Security-Policy** header (server/CDN). No inline scripts.

### 5.6 CSRF prevention
- Because we use cookies for the refresh token, the server must use `SameSite` cookies
  **and** the double-submit / synchronizer token pattern for state-changing requests.
- Access-token-bearing API calls use the `Authorization` header (not cookies), which is
  inherently CSRF-resistant. Keep mutations on header-auth endpoints.

### 5.7 Secure error handling
- Never surface raw server errors/stack traces to users. Normalize errors in the HTTP layer
  into a safe `ApiError` shape with a user-friendly message.
- Log full detail to the logger (Sentry) — log to the user a generic message + a trace id.
- Don't leak whether an email exists ("invalid credentials", not "no such user").

### 5.8 Other
- Pin and audit dependencies (`npm audit`, Dependabot/Renovate).
- Use Subresource Integrity for any third-party scripts.
- Set security headers via the host/CDN: `Strict-Transport-Security`, `X-Content-Type-
  Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.

---

## 6. State Management Strategy

| Kind of state | Tool | Notes |
|---|---|---|
| Server data (users, billing, lists) | **TanStack Query** | Source of truth is the server. Cache, refetch, invalidate. |
| Global UI/client state | **Zustand** | Theme, sidebar open, feature flags. |
| Local component state | `useState`/`useReducer` | Don't globalize what's local. |
| Form state | **React Hook Form** | Don't put form state in Zustand. |
| URL state | React Router params/search | Sharable, bookmarkable state belongs in the URL. |

Rule: **never duplicate server state into the global store.** It causes stale data and sync bugs.

---

## 7. Performance & Scalability

- **Route-level code splitting** with `React.lazy` + `Suspense`; each feature is its own chunk.
- Use TanStack Query `staleTime`/`gcTime` deliberately; prefetch on hover/navigation intent.
- Memoize expensive renders (`React.memo`, `useMemo`) only after measuring.
- Virtualize long lists (`@tanstack/react-virtual`).
- Keep the shared `components/` library tree-shakeable (named exports, no side effects).
- Define a feature contract so teams work in parallel without merge contention.
- Budget the bundle in CI (e.g. `size-limit`); fail the build on regressions.

---

## 8. Tooling, CI/CD & Git Workflow

### Linting & formatting
- ESLint (typescript-eslint, react-hooks, jsx-a11y, import boundaries) + Prettier.
- Enforce the dependency rule with `eslint-plugin-boundaries` / `import/no-restricted-paths`
  (features can't import each other; shared can't import features).

### Pre-commit (Husky + lint-staged)
- `pre-commit`: run ESLint + Prettier on staged files, `tsc --noEmit`.
- `commit-msg`: commitlint enforces **Conventional Commits** (`feat:`, `fix:`, `chore:`...).

### CI (GitHub Actions — see `.github/workflows/ci.yml`)
1. Install (cached) → 2. `lint` → 3. `type-check` → 4. `test --coverage` → 5. `build`.
- Branch protection: PRs require green CI + ≥1 review. No direct pushes to `main`.

### Git workflow (trunk-based)
- `main` is always deployable. Short-lived branches: `feat/…`, `fix/…`, `chore/…`.
- Small PRs, squash-merge, conventional commit as the squash title → enables automated
  semantic versioning + changelog (`semantic-release` / `changesets`).

### CD
- Preview deploy per PR (Vercel/Netlify/S3+CloudFront). Promote to staging on merge to
  `main`, to production via tagged release with manual approval gate.
- Inject runtime config via build-time `VITE_` vars per environment; never bake secrets.

---

## 9. Testing Strategy

- **Unit:** pure utils, hooks (`@testing-library/react` `renderHook`), Zod schemas.
- **Integration:** components + hooks + mocked network via **MSW** (`src/test/server.ts`).
  Test behavior the user sees, not implementation details.
- **E2E:** critical flows (login, checkout) in Playwright against a seeded environment.
- Co-locate unit/integration tests with source. Aim for meaningful coverage on logic, not a %.
- Test the auth/RBAC guards explicitly — they're security-critical.

---

## 10. How to add a new feature (playbook)

1. `src/features/<name>/` with `api/ components/ hooks/ schemas/ types.ts index.ts`.
2. Define types + Zod schemas first (contract-first).
3. Add API functions in `api/`, wrap them in TanStack Query hooks in `hooks/`.
4. Build presentational components; keep logic in hooks.
5. Register routes (lazy) in `src/routes`, guard with `ProtectedRoute`/`RoleGuard`.
6. Export only the public surface from `index.ts`.
7. Write tests (schema + hook + one integration). Open a small PR.

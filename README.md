# Secure React SaaS — Starter Architecture

A production-ready, scalable, and secure React + TypeScript application structure
following feature-based (domain-driven) clean architecture. Designed for large teams.

> 📐 **Read [`ARCHITECTURE.md`](./ARCHITECTURE.md) first** — it documents the folder
> tree, conventions, security model, state strategy, and the full rationale.

## Stack

React 18 · TypeScript (strict) · Vite · React Router v6 · TanStack Query · Zustand ·
Axios · Zod · React Hook Form · DOMPurify · Vitest + RTL + MSW · Playwright · ESLint +
Prettier · Husky + lint-staged + commitlint.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in VITE_API_BASE_URL etc.
npm run dev
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check then production build |
| `npm run lint` | ESLint (0 warnings allowed) |
| `npm run type-check` | `tsc --noEmit` |
| `npm test` | Run unit + integration tests |
| `npm run test:coverage` | Tests with coverage |
| `npm run e2e` | Playwright E2E |
| `npm run format` | Prettier write |

## Where things live (short version)

- **`src/features/*`** — domain modules (auth, dashboard, billing…). Most work happens here.
- **`src/components`, `src/hooks`, `src/lib`, `src/utils`** — shared, domain-agnostic code.
- **`src/routes`** — route tree, `ProtectedRoute` (auth), `RoleGuard` (RBAC).
- **`src/lib/http`** — Axios client with refresh-token interceptor + error normalization.
- **`src/config/env.ts`** — Zod-validated environment variables.

## Security at a glance

- Access token in **memory only**; refresh token in an **httpOnly cookie** (server-set).
- All external input validated with **Zod** at the boundary.
- Errors normalized into a safe shape — no server internals reach the UI.
- Client RBAC is **UX only** — the backend must authorize every request.

See `ARCHITECTURE.md` §5 for the complete security model.

## Conventions

Feature folders expose a single `index.ts` public API; importing a feature's internals
is blocked by ESLint boundary rules. Commits follow Conventional Commits. Branches:
`feat/…`, `fix/…`, `chore/…`. Trunk-based, squash-merge, small PRs.

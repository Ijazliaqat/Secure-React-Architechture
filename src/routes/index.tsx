import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Role } from '@/features/auth';
import { RootLayout } from '@/layouts/RootLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleGuard } from './RoleGuard';
import { paths } from './paths';

// Route-level code splitting: each page is its own chunk, loaded on demand.
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'));
const BillingPage = lazy(() => import('@/features/billing/pages/BillingPage'));
const AdminPage = lazy(() => import('@/features/admin/pages/AdminPage'));
const ForbiddenPage = lazy(() => import('@/features/errors/pages/ForbiddenPage'));
const NotFoundPage = lazy(() => import('@/features/errors/pages/NotFoundPage'));

const withSuspense = (node: React.ReactNode) => (
  <Suspense fallback={<div aria-busy="true">Loading…</div>}>{node}</Suspense>
);

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      // ── Public ──────────────────────────────────────────────────────────
      {
        element: <AuthLayout />,
        children: [{ path: paths.login, element: withSuspense(<LoginPage />) }],
      },

      // ── Authenticated ───────────────────────────────────────────────────
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              { index: true, element: <Navigate to={paths.dashboard} replace /> },
              { path: paths.dashboard, element: withSuspense(<DashboardPage />) },
              { path: paths.billing, element: withSuspense(<BillingPage />) },

              // ── Authenticated + role-restricted (RBAC) ────────────────────
              {
                element: <RoleGuard roles={[Role.Admin]} />,
                children: [{ path: paths.admin, element: withSuspense(<AdminPage />) }],
              },
            ],
          },
        ],
      },

      // ── Errors ──────────────────────────────────────────────────────────
      { path: paths.forbidden, element: withSuspense(<ForbiddenPage />) },
      { path: paths.notFound, element: withSuspense(<NotFoundPage />) },
    ],
  },
]);

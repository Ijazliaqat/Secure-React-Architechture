import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { paths } from './paths';


export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading' || status === 'idle') {
    return <div aria-busy="true">Loading…</div>;
  }

  if (status !== 'authenticated') {
    return <Navigate to={paths.login} replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

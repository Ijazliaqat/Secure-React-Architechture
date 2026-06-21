import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import type { Permission, Role } from '@/features/auth';
import { paths } from './paths';

interface RoleGuardProps {
  
  roles?: Role[];
  
  permissions?: Permission[];
}


export function RoleGuard({ roles, permissions }: RoleGuardProps) {
  const { hasRole, hasPermission } = useAuth();

  const roleOk = !roles || roles.some(hasRole);
  const permsOk = !permissions || permissions.every(hasPermission);

  if (!roleOk || !permsOk) {
    return <Navigate to={paths.forbidden} replace />;
  }

  return <Outlet />;
}

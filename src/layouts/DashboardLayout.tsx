import { Outlet, NavLink } from 'react-router-dom';
import { useAuth, Role } from '@/features/auth';
import { Button } from '@/components/ui/Button';
import { paths } from '@/routes/paths';


export function DashboardLayout() {
  const { user, logout, hasRole } = useAuth();

  return (
    <div className="dashboard">
      <aside>
        <nav>
          <NavLink to={paths.dashboard}>Dashboard</NavLink>
          <NavLink to={paths.billing}>Billing</NavLink>
          {hasRole(Role.Admin) && <NavLink to={paths.admin}>Admin</NavLink>}
        </nav>
      </aside>
      <div className="dashboard__main">
        <header className="dashboard__header">
          <span>{user?.name}</span>
          <Button variant="ghost" onClick={() => void logout()}>
            Sign out
          </Button>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

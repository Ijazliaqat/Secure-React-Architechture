import { Link } from 'react-router-dom';
import { paths } from '@/routes/paths';

export default function ForbiddenPage() {
  return (
    <section>
      <h1>403 — Forbidden</h1>
      <p>You don’t have permission to view this page.</p>
      <Link to={paths.dashboard}>Back to dashboard</Link>
    </section>
  );
}

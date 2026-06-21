import { Link } from 'react-router-dom';
import { paths } from '@/routes/paths';

export default function NotFoundPage() {
  return (
    <section>
      <h1>404 — Not found</h1>
      <Link to={paths.home}>Go home</Link>
    </section>
  );
}

import { useDashboardStats } from '@/features/dashboard/hooks/useDashboardStats';


export default function DashboardPage() {
  const { data, isLoading, isError, error } = useDashboardStats();

  if (isLoading) return <p aria-busy="true">Loading dashboard…</p>;
  if (isError) return <p role="alert">{error.message}</p>;

  return (
    <section>
      <h1>Dashboard</h1>
      <ul>
        <li>Active users: {data?.activeUsers}</li>
        <li>MRR: {data?.mrr}</li>
      </ul>
    </section>
  );
}

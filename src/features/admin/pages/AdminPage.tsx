export default function AdminPage() {
  return (
    <section>
      <h1>Admin</h1>
      <p>Admin-only area. Reached only after ProtectedRoute + RoleGuard(Role.Admin).</p>
    </section>
  );
}

import { useAdminAuth } from "../../admin/useAdminAuth.js";

function AdminProfile() {
  const { admin } = useAdminAuth();

  return (
    <section className="admin-content">
      <h1>Admin Profile</h1>
      <dl className="admin-profile-card">
        <dt>Name</dt><dd>{admin?.name || "-"}</dd>
        <dt>Email</dt><dd>{admin?.email || "-"}</dd>
        <dt>Role</dt><dd>{admin?.role || "-"}</dd>
      </dl>
    </section>
  );
}

export default AdminProfile;

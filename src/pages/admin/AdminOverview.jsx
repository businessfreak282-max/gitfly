import { useOutletContext } from "react-router-dom";

function AdminOverview() {
  const { counts } = useOutletContext();

  return (
    <section className="admin-content">
      <h1>Dashboard Overview</h1>
      <div className="admin-stat-grid">
        <article>
          <span>Total products</span>
          <strong>{counts.products ?? "Unavailable"}</strong>
        </article>
        <article>
          <span>Total categories</span>
          <strong>{counts.categories ?? "Unavailable"}</strong>
        </article>
        <article>
          <span>Total orders</span>
          <strong>Not available</strong>
        </article>
      </div>
      <div className="admin-placeholder">
        Order data is not available in the current backend stage.
      </div>
    </section>
  );
}

export default AdminOverview;

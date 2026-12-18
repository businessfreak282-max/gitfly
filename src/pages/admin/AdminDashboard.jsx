import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../admin/useAdminAuth.js";
import "../../styles/admin.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

function AdminDashboard() {
  const { admin, token, logout } = useAdminAuth();
  const [counts, setCounts] = useState({ products: null, categories: null });
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/admin/login", { replace: true });
  }

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/products`).then((response) => response.ok ? response.json() : []),
      fetch(`${API_URL}/api/categories`).then((response) => response.ok ? response.json() : []),
    ]).then(([products, categories]) => {
      setCounts({ products: products.length, categories: categories.length });
    }).catch(() => setCounts({ products: null, categories: null }));
  }, [token]);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand"><span>Gift</span>ly</div>
        <nav>
          <NavLink to="/admin" end>Overview</NavLink>
          <NavLink to="/admin/products">Products</NavLink>
          <NavLink to="/admin/categories">Categories</NavLink>
          <NavLink to="/admin/orders">Orders</NavLink>
          <NavLink to="/admin/profile">Profile</NavLink>
        </nav>
        <button type="button" className="admin-logout" onClick={handleLogout}>Logout</button>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>Administrator</span>
            <strong>{admin?.name || "Giftly Admin"}</strong>
          </div>
        </header>
        <Outlet context={{ counts }} />
      </main>
    </div>
  );
}

export default AdminDashboard;

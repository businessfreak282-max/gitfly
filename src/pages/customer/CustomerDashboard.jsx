import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCustomerAuth } from "../../customer/useCustomerAuth.js";
import "../../styles/customer.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function CustomerDashboard() {
  const { customer, token } = useCustomerAuth();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("Loading...");

  const load = useCallback(async () => {
    setStatus("Loading...");
    try {
      const response = await fetch(`${API_URL}/api/orders/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load dashboard.");
      setOrders(data);
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    }
  }, [token]);

  useEffect(() => { Promise.resolve().then(load); }, [load]);

  const pending = orders.filter((order) =>
    ["Pending", "Confirmed", "Processing", "Shipped / Out for Delivery"].includes(order.orderStatus)
  ).length;
  const delivered = orders.filter((order) => order.orderStatus === "Delivered").length;
  const recent = orders.slice(0, 5);

  return (
    <main className="customer-account-page customer-dashboard-page">
      <section className="customer-dashboard">
        <CustomerAccountNav />
        <h1>Welcome, {customer?.name || "Giftly customer"}</h1>
        {status && <div className="customer-alert">{status}</div>}
        <div className="customer-stat-grid">
          <article><span>Total orders</span><strong>{orders.length}</strong></article>
          <article><span>Pending / active</span><strong>{pending}</strong></article>
          <article><span>Delivered</span><strong>{delivered}</strong></article>
        </div>
        <section className="customer-recent">
          <h2>Recent orders</h2>
          {recent.length === 0 ? <p>No recent orders.</p> : recent.map((order) => (
            <Link className="customer-recent-row" key={order._id} to={`/account/orders/${order._id}`}>
              <strong>{order.orderNumber}</strong>
              <span>{order.orderStatus}</span>
              <span>৳ {order.grandTotal}</span>
            </Link>
          ))}
        </section>
        <div className="customer-quick-links">
          <Link to="/account/profile">Edit profile</Link>
          <Link to="/account/orders">View order history</Link>
        </div>
      </section>
    </main>
  );
}

export function CustomerAccountNav() {
  return (
    <nav className="customer-account-nav" aria-label="Customer account">
      <Link to="/account/dashboard">Dashboard</Link>
      <Link to="/account/orders">My Orders</Link>
      <Link to="/account/profile">Profile</Link>
    </nav>
  );
}

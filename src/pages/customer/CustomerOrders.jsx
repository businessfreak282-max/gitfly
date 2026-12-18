import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCustomerAuth } from "../../customer/useCustomerAuth.js";
import { CustomerAccountNav } from "./CustomerDashboard.jsx";
import "../../styles/customer.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

function CustomerOrders() {
  const { token } = useCustomerAuth();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("Loading...");

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/orders/my`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load orders.");
        if (active) setOrders(data);
      })
      .catch((error) => { if (active) setStatus(error.message); })
      .finally(() => { if (active) setStatus((current) => current === "Loading..." ? "No orders found." : current); });
    return () => { active = false; };
  }, [token]);

  return (
    <main className="customer-account-page">
      <section className="customer-account-card">
        <CustomerAccountNav />
        <h1>My Orders</h1>
        {orders.length === 0 ? <p>{status}</p> : (
          <div className="customer-orders">
            {orders.map((order) => (
              <Link className="customer-order-row" key={order._id} to={`/account/orders/${order._id}`}>
                <strong>{order.orderNumber}</strong>
                <span>{order.orderStatus}</span>
                <span>৳ {order.grandTotal}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default CustomerOrders;

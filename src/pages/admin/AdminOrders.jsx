import { useCallback, useEffect, useState } from "react";
import { useAdminAuth } from "../../admin/useAdminAuth.js";
import "../../styles/admin.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
const statuses = ["Pending", "Confirmed", "Processing", "Shipped / Out for Delivery", "Delivered", "Cancelled"];

function AdminOrders() {
  const { token } = useAdminAuth();
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setStatus("");
    try {
      const response = await fetch(`${API_URL}/api/orders/admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load orders.");
      setOrders(data);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { Promise.resolve().then(load); }, [load]);

  async function updateStatus(id, nextStatus) {
    setStatus("");
    const response = await fetch(`${API_URL}/api/orders/admin/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await response.json();
    if (!response.ok) { setStatus(data.message || "Unable to update status."); return; }
    setStatus("Order status updated.");
    await load();
  }

  async function markPaid(id) {
    setStatus("");
    const response = await fetch(`${API_URL}/api/orders/admin/${id}/payment`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ paymentStatus: "Paid" }),
    });
    const data = await response.json();
    if (!response.ok) { setStatus(data.message || "Unable to update payment."); return; }
    setStatus("COD payment marked paid.");
    await load();
  }

  async function downloadInvoice(order) {
    setStatus("");
    try {
      const response = await fetch(`${API_URL}/api/orders/admin/${order._id}/invoice`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Unable to download invoice.");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Giftly-${order.orderNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setStatus(error.message);
    }
  }

  return (
    <section className="admin-content">
      <h1>Orders</h1>
      {status && <div className="admin-alert">{status}</div>}
      {loading ? <p>Loading orders...</p> : orders.length === 0 ? <p>No orders found.</p> : (
        <div className="admin-table-wrap"><table className="admin-table">
          <thead><tr><th>Reference</th><th>Customer</th><th>Total</th><th>Order status</th><th>Payment</th><th>Actions</th></tr></thead>
          <tbody>{orders.map((order) => (
            <tr key={order._id}>
              <td>{order.orderNumber}</td><td>{order.customer?.name}</td><td>৳ {order.grandTotal}</td>
              <td>{order.orderStatus}</td><td>{order.paymentStatus}</td>
              <td>
                <button type="button" onClick={() => setSelected(order)}>Details</button>{" "}
                <select aria-label={`Status for ${order.orderNumber}`} defaultValue={order.orderStatus} onChange={(e) => updateStatus(order._id, e.target.value)}>
                  {statuses.map((item) => <option key={item}>{item}</option>)}
                </select>{" "}
                {order.paymentStatus !== "Paid" && <button type="button" onClick={() => markPaid(order._id)}>Mark Paid</button>}
                {" "}<button type="button" onClick={() => downloadInvoice(order)}>Invoice</button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      {selected && (
        <div className="admin-order-detail">
          <button type="button" onClick={() => setSelected(null)}>Close</button>
          <h2>{selected.orderNumber}</h2>
          <p><strong>Customer:</strong> {selected.customer?.name}</p>
          <p><strong>Phone:</strong> {selected.customer?.phone}</p>
          <p><strong>Address:</strong> {selected.customer?.address}</p>
          {selected.items?.map((item) => (
            <p key={item.product}>{item.nameSnapshot} × {item.quantity} — ৳ {item.lineTotal}</p>
          ))}
        </div>
      )}
    </section>
  );
}

export default AdminOrders;

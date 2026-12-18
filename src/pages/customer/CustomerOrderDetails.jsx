import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCustomerAuth } from "../../customer/useCustomerAuth.js";
import { CustomerAccountNav } from "./CustomerDashboard.jsx";
import "../../styles/customer.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function CustomerOrderDetails() {
  const { id } = useParams();
  const { token } = useCustomerAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  async function downloadInvoice() {
    setInvoiceLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/orders/my/${id}/invoice`, {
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
    } catch (downloadError) {
      setError(downloadError.message);
    } finally {
      setInvoiceLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/orders/my/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load order.");
      if (active) setOrder(data);
    }).catch((loadError) => {
      if (active) setError(loadError.message);
    });
    return () => { active = false; };
  }, [id, token]);

  if (error) return <main className="customer-account-page"><div className="customer-alert">{error}</div></main>;
  if (!order) return <main className="customer-account-page"><p>Loading order...</p></main>;

  const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];

  return (
    <main className="customer-account-page">
      <section className="customer-dashboard">
        <CustomerAccountNav />
        <Link className="customer-back" to="/account/orders">← Back to orders</Link>
        <h1>Order {order.orderNumber}</h1>
        <button className="customer-invoice-button" type="button" onClick={downloadInvoice} disabled={invoiceLoading}>
          {invoiceLoading ? "Preparing invoice..." : "Download Invoice"}
        </button>
        <div className="customer-order-meta">
          <p><strong>Order date:</strong> {order.createdAt ? new Date(order.createdAt).toLocaleString() : "-"}</p>
          <p><strong>Current status:</strong> {order.orderStatus}</p>
          <p><strong>Payment method:</strong> {order.paymentMethod}</p>
          <p><strong>COD payment status:</strong> {order.paymentStatus}</p>
        </div>

        <h2>Tracking</h2>
        {history.length === 0 ? (
          <p>Current status: {order.orderStatus}. No status history is stored.</p>
        ) : (
          <ol className="customer-timeline">
            {history.map((entry, index) => (
              <li key={`${entry.status}-${entry.changedAt}-${index}`}>
                <span className="customer-timeline-dot" />
                <strong>{entry.status}</strong>
                {entry.changedAt && <small>{new Date(entry.changedAt).toLocaleString()}</small>}
              </li>
            ))}
          </ol>
        )}

        <h2>Items</h2>
        <div className="customer-order-items">
          {order.items?.map((item, index) => (
            <div key={`${item.product}-${index}`}>
              <span>{item.nameSnapshot}</span>
              <span>৳ {item.unitPriceSnapshot} × {item.quantity}</span>
              <strong>৳ {item.lineTotal}</strong>
            </div>
          ))}
        </div>
        <div className="customer-order-totals">
          <p><span>Subtotal</span><strong>৳ {order.subtotal}</strong></p>
          <p><span>Delivery</span><strong>৳ {order.deliveryFee}</strong></p>
          <p><span>Total</span><strong>৳ {order.grandTotal}</strong></p>
        </div>

        <h2>Delivery information</h2>
        <div className="customer-delivery">
          <p><strong>{order.customer?.name}</strong></p>
          <p>{order.customer?.phone}</p>
          <p>{order.customer?.address}</p>
        </div>
      </section>
    </main>
  );
}

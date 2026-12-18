import { useCallback, useEffect, useState } from "react";
import { useCustomerAuth } from "../../customer/useCustomerAuth.js";
import "../../styles/customer.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function CustomerNotifications() {
  const { token } = useCustomerAuth();
  const [notifications, setNotifications] = useState([]);
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    setStatus("");
    try {
      const response = await fetch(`${API_URL}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load notifications.");
      setNotifications(data);
    } catch (error) {
      setStatus(error.message);
    }
  }, [token]);

  useEffect(() => { Promise.resolve().then(load); }, [load]);

  async function markRead(id) {
    await fetch(`${API_URL}/api/notifications/${id}/read`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    await load();
    window.dispatchEvent(new Event("giftly-notifications-updated"));
  }

  async function markAllRead() {
    await fetch(`${API_URL}/api/notifications/read-all`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    await load();
    window.dispatchEvent(new Event("giftly-notifications-updated"));
  }

  return (
    <main className="customer-account-page">
      <section className="customer-dashboard">
        <h1>Notifications</h1>
        {status && <div className="customer-alert">{status}</div>}
        <button className="customer-notification-read-all" type="button" onClick={markAllRead}>Mark all read</button>
        {notifications.length === 0 ? <p>No notifications.</p> : (
          <div className="customer-notification-list">
            {notifications.map((notification) => (
              <article className={notification.read ? "" : "unread"} key={notification._id}>
                <strong>{notification.message}</strong>
                <small>{notification.createdAt ? new Date(notification.createdAt).toLocaleString() : ""}</small>
                {!notification.read && <button type="button" onClick={() => markRead(notification._id)}>Mark read</button>}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

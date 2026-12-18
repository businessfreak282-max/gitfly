import { useState } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { useCustomerAuth } from "../customer/useCustomerAuth.js";

import "../styles/pages.css";
import "../styles/cart.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

function Cart({ cartItems, updateCartQuantity, removeFromCart, clearCart }) {
  const { customer, token } = useCustomerAuth();
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  async function checkout(event) {
    event.preventDefault();
    setStatus("");
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          customerName: customerName || customer?.name || "",
          phone: phone || customer?.phone || "",
          address: address || customer?.address || "",
          paymentMethod: "COD",
          items: cartItems.map((item) => ({
            productId: item.id || item._id,
            quantity: item.quantity,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.errors?.join(" ") || data.message || "Unable to place order.");
      setConfirmation(data.order);
      clearCart();
    } catch (error) {
      setStatus(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Your Cart</h1>
          <p>Review your gifts before checkout.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {cartItems.length === 0 ? (
            <div className="cart-empty">
              <p>Your cart is empty.</p>
              <Link className="btn" to="/shop">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-items">
                {cartItems.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <div className="cart-item-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <span>Gift</span>
                      )}
                    </div>

                    <div className="cart-item-info">
                      <h2>{item.name}</h2>
                      <p>৳ {item.price}</p>
                    </div>

                    <div className="cart-item-actions">
                      <div className="quantity-controls">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, -1)}
                          aria-label={`Decrease ${item.name} quantity`}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, 1)}
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="remove-item"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={18} />
                        Remove
                      </button>
                    </div>

                    <strong className="cart-item-total">
                      ৳ {item.price * item.quantity}
                    </strong>
                  </div>
                ))}
              </div>

              <aside className="cart-summary">
                <h2>Order Summary</h2>
                <div className="cart-summary-total">
                  <span>Total</span>
                  <strong>৳ {total}</strong>
                </div>
                {confirmation ? (
                  <div className="checkout-confirmation" role="status">
                    <strong>Order placed</strong>
                    <p>Reference: {confirmation.orderNumber}</p>
                    {confirmation.id && token && customer && (
                      <Link to={`/account/orders/${confirmation.id}`}>View order details</Link>
                    )}
                  </div>
                ) : (
                  <form className="checkout-form" onSubmit={checkout}>
                    {status && <div className="checkout-error" role="alert">{status}</div>}
                    <label htmlFor="checkout-name">Customer name</label>
                    <input id="checkout-name" value={customerName || customer?.name || ""} onChange={(e) => setCustomerName(e.target.value)} required />
                    <label htmlFor="checkout-phone">Phone number</label>
                    <input id="checkout-phone" value={phone || customer?.phone || ""} onChange={(e) => setPhone(e.target.value)} required />
                    <label htmlFor="checkout-address">Full delivery address</label>
                    <textarea id="checkout-address" value={address || customer?.address || ""} onChange={(e) => setAddress(e.target.value)} required />
                    <div className="cod-option"><strong>Payment:</strong> Cash on Delivery</div>
                    <button type="submit" disabled={submitting}>{submitting ? "Placing order..." : "Place COD Order"}</button>
                  </form>
                )}
              </aside>
            </div>
          )}
          {confirmation && cartItems.length === 0 && (
            <div className="checkout-confirmation cart-confirmation" role="status">
              <strong>Order placed successfully</strong>
              <p>Reference: {confirmation.orderNumber}</p>
              {confirmation.id && token && customer && <Link to={`/account/orders/${confirmation.id}`}>View order details</Link>}
              <Link className="btn" to="/shop">Continue Shopping</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default Cart;

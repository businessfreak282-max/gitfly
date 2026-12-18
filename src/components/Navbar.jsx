
import { Link, NavLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCustomerAuth } from "../customer/useCustomerAuth.js";
import "../styles/navbar.css";

function Navbar({ cartCount = 0 }) {
  const { customer, token, logout } = useCustomerAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    async function refreshCount() {
      if (!token) {
        setUnreadCount(0);
        return;
      }
      const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
      try {
        const response = await fetch(`${API_URL}/api/notifications/unread-count`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const data = await response.json();
        setUnreadCount(data.count || 0);
      } catch {
        // Keep the previous count if the API is unavailable.
      }
    }
    Promise.resolve().then(refreshCount);
    window.addEventListener("giftly-notifications-updated", refreshCount);
    return () => window.removeEventListener("giftly-notifications-updated", refreshCount);
  }, [token]);

  async function handleLogout() {
    await logout();
    navigate("/", { replace: true });
  }
  return (
    <header className="navbar">
      <div className="navbar-container">

        {/* Business Logo / Brand */}
        <Link to="/" className="navbar-logo">
          <span>Gift</span>ly
        </Link>

        {/* Navigation Links */}
        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/affordable">Affordable</NavLink>
          <NavLink to="/premium">Premium</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>

        {/* Shopping Cart */}
        <Link to="/cart" className="cart-link">
          🛒 Cart
          <span className="cart-count">{cartCount}</span>
        </Link>

        <div className="customer-nav">
          {token && customer ? (
            <>
              <Link to="/account/dashboard">Dashboard</Link>
              <Link to="/account/profile">Profile</Link>
              <Link to="/account/orders">Orders</Link>
              <Link to="/account/notifications">Notifications ({unreadCount})</Link>
              <button type="button" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/account/login">Login</Link>
              <Link to="/account/register">Register</Link>
            </>
          )}
        </div>

      </div>
    </header>
  );
}

export default Navbar;

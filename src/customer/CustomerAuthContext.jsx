import { useEffect, useState } from "react";
import { CustomerAuthContext } from "./CustomerAuthContext.js";

const TOKEN_KEY = "giftly_customer_token";
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export function CustomerAuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const [customer, setCustomer] = useState(null);
  const [checking, setChecking] = useState(Boolean(token));

  function clearSession() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setCustomer(null);
  }

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!token) {
        setChecking(false);
        setCustomer(null);
        return;
      }
      try {
        const response = await fetch(`${API_URL}/api/customers/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Customer session expired.");
        const profile = await response.json();
        if (active) setCustomer(profile);
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setChecking(false);
      }
    }
    verify();
    return () => { active = false; };
  }, [token]);

  async function register(values) {
    const response = await fetch(`${API_URL}/api/customers/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.errors?.join(" ") || data.message || "Unable to register.");
    return data;
  }

  async function login(email, password) {
    const response = await fetch(`${API_URL}/api/customers/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Unable to sign in.");
    sessionStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setCustomer(data.customer);
    setChecking(false);
  }

  async function logout() {
    if (token) {
      try {
        await fetch(`${API_URL}/api/customers/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Clear the local session even if the API is unavailable.
      }
    }
    clearSession();
  }

  async function updateProfile(values) {
    const response = await fetch(`${API_URL}/api/customers/me`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(values),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Unable to update profile.");
    setCustomer(data);
  }

  const value = { token, customer, checking, register, login, logout, updateProfile };
  return <CustomerAuthContext.Provider value={value}>{children}</CustomerAuthContext.Provider>;
}

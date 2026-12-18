import { useEffect, useState } from "react";
import { AdminAuthContext } from "./AdminAuthContext.js";
const TOKEN_KEY = "giftly_admin_token";
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export function AdminAuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(Boolean(token));

  function clearSession() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setAdmin(null);
  }

  useEffect(() => {
    let active = true;

    async function verify() {
      if (!token) {
        setChecking(false);
        setAdmin(null);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/admin/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Session expired.");
        const profile = await response.json();
        if (active) setAdmin(profile);
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setChecking(false);
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [token]);

  async function login(email, password) {
    const response = await fetch(`${API_URL}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Unable to sign in.");
    }

    sessionStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setAdmin(data.admin);
    setChecking(false);
    return data;
  }

  async function logout() {
    if (token) {
      try {
        await fetch(`${API_URL}/api/admin/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // The local session should still be cleared if the API is unavailable.
      }
    }
    clearSession();
  }

  const value = { token, admin, checking, login, logout };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

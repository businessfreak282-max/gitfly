import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useCustomerAuth } from "../../customer/useCustomerAuth.js";
import "../../styles/customer.css";

export default function CustomerLogin() {
  const { token, customer, login } = useCustomerAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  if (token && customer) return <Navigate to="/account/profile" replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/account/profile", { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="customer-auth-page">
      <form className="customer-auth-card" onSubmit={submit}>
        <div className="customer-auth-brand"><span>Gift</span>ly Account</div>
        <h1>Customer login</h1>
        {error && <div className="customer-alert" role="alert">{error}</div>}
        <label htmlFor="customer-email">Email</label>
        <input id="customer-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="customer-password">Password</label>
        <input id="customer-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <button disabled={loading} type="submit">{loading ? "Signing in..." : "Sign in"}</button>
        <p>New to Giftly? <Link to="/account/register">Create an account</Link></p>
      </form>
    </main>
  );
}

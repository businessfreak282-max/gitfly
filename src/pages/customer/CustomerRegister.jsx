import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCustomerAuth } from "../../customer/useCustomerAuth.js";
import "../../styles/customer.css";

export default function CustomerRegister() {
  const { register } = useCustomerAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/account/login", { replace: true });
    } catch (registerError) {
      setError(registerError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="customer-auth-page">
      <form className="customer-auth-card" onSubmit={submit}>
        <div className="customer-auth-brand"><span>Gift</span>ly Account</div>
        <h1>Create account</h1>
        {error && <div className="customer-alert" role="alert">{error}</div>}
        <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input required type="password" minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <label>Phone (optional)<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        <label>Address (optional)<textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
        <button disabled={loading} type="submit">{loading ? "Creating..." : "Create account"}</button>
        <p>Already have an account? <Link to="/account/login">Sign in</Link></p>
      </form>
    </main>
  );
}

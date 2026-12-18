import { useState } from "react";
import { useCustomerAuth } from "../../customer/useCustomerAuth.js";
import { CustomerAccountNav } from "./CustomerDashboard.jsx";
import "../../styles/customer.css";

export default function CustomerProfile() {
  const { customer, updateProfile } = useCustomerAuth();
  const [name, setName] = useState(customer?.name || "");
  const [phone, setPhone] = useState(customer?.phone || "");
  const [address, setAddress] = useState(customer?.address || "");
  const [status, setStatus] = useState("");

  async function submit(event) {
    event.preventDefault();
    setStatus("");
    try {
      await updateProfile({ name, phone, address });
      setStatus("Profile updated.");
    } catch (error) {
      setStatus(error.message);
    }
  }

  return (
    <main className="customer-account-page">
      <section className="customer-profile-card">
        <CustomerAccountNav />
        <h1>My Profile</h1>
        {status && <div className="customer-alert">{status}</div>}
        <p>Email: {customer?.email}</p>
        <form onSubmit={submit}>
          <label>Name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
          <label>Phone<input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
          <label>Address<textarea value={address} onChange={(e) => setAddress(e.target.value)} /></label>
          <button type="submit">Save profile</button>
        </form>
      </section>
    </main>
  );
}

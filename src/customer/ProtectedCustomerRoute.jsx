import { Navigate, Outlet } from "react-router-dom";
import { useCustomerAuth } from "./useCustomerAuth.js";

export default function ProtectedCustomerRoute() {
  const { token, customer, checking } = useCustomerAuth();
  if (checking) return <div className="customer-loading">Checking account session...</div>;
  if (!token || !customer) return <Navigate to="/account/login" replace />;
  return <Outlet />;
}

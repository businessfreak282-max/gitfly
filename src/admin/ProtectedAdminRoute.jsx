import { Navigate, Outlet } from "react-router-dom";
import { useAdminAuth } from "./useAdminAuth.js";

function ProtectedAdminRoute() {
  const { token, admin, checking } = useAdminAuth();

  if (checking) {
    return <div className="admin-loading">Checking administrator session...</div>;
  }

  if (!token || !admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedAdminRoute;

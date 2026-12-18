import { Navigate } from "react-router-dom";

const VALID_ROLES = ["admin", "manager", "employee", "customer"];

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const rawUser = localStorage.getItem("user");

  let user = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser);
    } catch {
      localStorage.removeItem("user");
    }
  }

  if (!token || !user || !user.role) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback = VALID_ROLES.includes(user.role)
      ? `/${user.role}/dashboard`
      : "/";
    return <Navigate to={fallback} replace />;
  }

  return children;
}
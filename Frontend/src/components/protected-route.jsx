import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";

export function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    // Remember where they were going, to return there after signing in
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

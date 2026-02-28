import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../../lib/store/authStore";
import { usePermissions } from "../../lib/hooks/usePermissions";

interface ProtectedRouteProps {
  redirectTo?: string;
}

export const ProtectedRoute = ({
  redirectTo = "/login",
}: ProtectedRouteProps) => {
  const { isAuthenticated } = useAuthStore();
  const { canAccessRoute } = usePermissions();
  const location = useLocation();

  // First check if user is authenticated
  if (!isAuthenticated()) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Then check if user has permission for this route
  if (!canAccessRoute(location.pathname)) {
    return <Navigate to="/access-denied" replace />;
  }

  return <Outlet />;
};

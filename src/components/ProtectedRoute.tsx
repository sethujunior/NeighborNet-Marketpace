import { Navigate, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useAuth, dashboardPathFor } from "@/context/AuthContext";
import type { Role } from "@/types";
import { LoadingSpinner } from "./common";

/**
 * UI-level guard only. Real authorisation must be enforced by Spring Security
 * on every API endpoint — never trust this check alone.
 */
export function ProtectedRoute({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <LoadingSpinner label="Checking your session…" />;
  if (!user) return <Navigate to="/login" search={{ redirect: location.pathname }} replace />;
  if (roles && !roles.includes(user.role))
    return <Navigate to={dashboardPathFor(user.role)} replace />;
  return <>{children}</>;
}

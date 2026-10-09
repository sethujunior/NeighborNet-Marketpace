import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth, dashboardPathFor } from "@/context/AuthContext";
import type { Role } from "@/types";
import { LoadingSpinner } from "./common";

export function ProtectedRoute({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user, ready } = useAuth();
  const navigate = useNavigate();

  const allowed = !!user && (!roles || roles.includes(user.role));

  useEffect(() => {
    if (!ready) return;

    if (!user) {
      void navigate({ to: "/login", replace: true });
    } else if (!allowed) {
      void navigate({
        to: dashboardPathFor(user.role),
        replace: true,
      });
    }
  }, [ready, user, allowed, navigate]);

  if (!ready) {
    return <LoadingSpinner label="Checking your session…" />;
  }

  if (!allowed) {
    return null;
  }

  return <>{children}</>;
}

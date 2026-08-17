import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AppLoadingScreen } from "@/components/feedback/AppLoadingScreen";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { Role } from "@/features/auth/types/auth.types";

interface RoleGuardProps {
  allowedRoles: readonly Role[];
  children?: ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <AppLoadingScreen />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate replace state={{ from: location }} to="/403" />;
  }

  return children ?? <Outlet />;
}

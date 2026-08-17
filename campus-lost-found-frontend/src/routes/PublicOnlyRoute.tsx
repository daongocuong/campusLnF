import type { ReactNode } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AppLoadingScreen } from "@/components/feedback/AppLoadingScreen";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getDefaultRouteForRole } from "@/features/auth/utils/roleRedirect";

interface PublicOnlyRouteProps {
  children?: ReactNode;
}

export function PublicOnlyRoute({ children }: PublicOnlyRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <AppLoadingScreen />;
  }

  if (isAuthenticated && user) {
    return <Navigate replace to={getDefaultRouteForRole(user.role)} />;
  }

  return children ?? <Outlet />;
}

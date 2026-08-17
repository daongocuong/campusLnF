import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  getCurrentUser,
  login as loginRequest,
  register as registerRequest,
} from "@/features/auth/api/authApi";
import { AuthContext } from "@/features/auth/context/AuthContext";
import type {
  CurrentUser,
  LoginRequest,
  RegisterRequest,
} from "@/features/auth/types/auth.types";
import {
  getAccessToken,
  removeAccessToken,
  setAccessToken,
} from "@/features/auth/utils/tokenStorage";
import {
  setAccessTokenGetter,
  setUnauthorizedHandler,
} from "@/api/axiosClient";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    removeAccessToken();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const refreshCurrentUser = useCallback(async () => {
    if (!getAccessToken()) {
      setUser(null);
      return null;
    }

    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      return currentUser;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession]);

  const login = useCallback(async (request: LoginRequest) => {
    const authResponse = await loginRequest(request);
    setAccessToken(authResponse.accessToken);

    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      clearSession();
      throw error;
    }
  }, [clearSession]);

  const register = useCallback((request: RegisterRequest) => {
    return registerRequest(request);
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  useEffect(() => {
    let isActive = true;

    setAccessTokenGetter(getAccessToken);
    setUnauthorizedHandler(() => {
      if (isActive) {
        clearSession();
      }
    });

    async function restoreSession() {
      if (!getAccessToken()) {
        if (isActive) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        if (isActive) {
          setUser(currentUser);
        }
      } catch {
        if (isActive) {
          clearSession();
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();

    return () => {
      isActive = false;
      setUnauthorizedHandler(null);
    };
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      logout,
      refreshCurrentUser,
    }),
    [isLoading, login, logout, refreshCurrentUser, register, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

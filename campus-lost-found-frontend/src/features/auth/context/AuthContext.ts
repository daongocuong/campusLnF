import { createContext } from "react";
import type {
  CurrentUser,
  LoginRequest,
  RegisterRequest,
} from "@/features/auth/types/auth.types";

export interface AuthContextValue {
  user: CurrentUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (request: LoginRequest) => Promise<CurrentUser>;
  register: (request: RegisterRequest) => Promise<CurrentUser>;
  logout: () => void;
  refreshCurrentUser: () => Promise<CurrentUser | null>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

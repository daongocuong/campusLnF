import { axiosClient, unwrapApiResponse } from "@/api/axiosClient";
import { endpoints } from "@/api/endpoints";
import type {
  AuthResponse,
  CurrentUser,
  LoginRequest,
  RegisterRequest,
} from "@/features/auth/types/auth.types";

export function login(request: LoginRequest) {
  return unwrapApiResponse<AuthResponse>(
    axiosClient.post(endpoints.auth.login, request),
  );
}

export function register(request: RegisterRequest) {
  return unwrapApiResponse<CurrentUser>(
    axiosClient.post(endpoints.auth.register, request),
  );
}

export function getCurrentUser() {
  return unwrapApiResponse<CurrentUser>(axiosClient.get(endpoints.auth.me));
}

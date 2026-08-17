export type Role = "USER" | "STAFF" | "ADMIN";

export type AccountStatus =
  | "PENDING_VERIFICATION"
  | "ACTIVE"
  | "SUSPENDED"
  | "DISABLED";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  campusCode: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: "Bearer";
}

export interface CurrentUser {
  id: number;
  email: string;
  fullName: string;
  campusCode: string;
  role: Role;
  accountStatus: AccountStatus;
}

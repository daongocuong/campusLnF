import type { Role } from "@/features/auth/types/auth.types";

export function getDefaultRouteForRole(role: Role) {
  if (role === "ADMIN") {
    return "/admin";
  }

  if (role === "STAFF") {
    return "/staff";
  }

  return "/";
}

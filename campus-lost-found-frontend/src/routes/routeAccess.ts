import type { Role } from "@/features/auth/types/auth.types";

export function isPathAllowedForRole(pathname: string, role: Role) {
  if (pathname.startsWith("/admin")) {
    return role === "ADMIN";
  }

  if (pathname.startsWith("/staff")) {
    return role === "STAFF" || role === "ADMIN";
  }

  return true;
}

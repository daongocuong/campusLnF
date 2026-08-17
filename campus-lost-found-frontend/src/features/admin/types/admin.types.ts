import type { AccountStatus, Role } from "@/features/auth/types/auth.types";
import type {
  CategoryResponse,
  UniversityResponse,
} from "@/features/items/types/item.types";

export interface AdminDashboardResponse {
  totalUsers: number;
  totalStaff: number;
  openItems: number;
  resolvedItems: number;
  closedItems: number;
  hiddenItems: number;
  openReports: number;
  totalConversations: number;
}

export interface AdminUserResponse {
  id: number;
  email: string;
  fullName: string;
  campusCode: string;
  phone: string | null;
  avatarUrl: string | null;
  role: Role;
  accountStatus: AccountStatus;
  emailVerified: boolean;
  reputationScore: number;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUsersParams {
  keyword?: string;
  role?: Role;
  accountStatus?: AccountStatus;
  page?: number;
  size?: number;
}

export interface UpdateUserRoleRequest {
  role: Exclude<Role, "ADMIN">;
  reason?: string | null;
}

export interface UpdateUserStatusRequest {
  status: Extract<AccountStatus, "ACTIVE" | "SUSPENDED">;
  reason?: string | null;
}

export interface CreateCategoryRequest {
  name: string;
  slug: string;
  description?: string | null;
  iconUrl?: string | null;
  sortOrder?: number | null;
}

export interface UpdateCategoryRequest {
  name?: string;
  slug?: string;
  description?: string | null;
  iconUrl?: string | null;
  sortOrder?: number | null;
  active?: boolean;
}

export type AdminCategoryResponse = CategoryResponse;

export interface CreateUniversityRequest {
  name: string;
  slug?: string | null;
}

export interface UpdateUniversityRequest {
  name?: string;
  slug?: string | null;
  active?: boolean;
}

export type AdminUniversityResponse = UniversityResponse;

export type AuditAction =
  | "ITEM_HIDDEN"
  | "ITEM_DELETED"
  | "ITEM_RESTORED"
  | "REPORT_IN_REVIEW"
  | "REPORT_RESOLVED"
  | "REPORT_REJECTED"
  | "USER_SUSPENDED"
  | "USER_ACTIVATED"
  | "USER_ROLE_CHANGED";

export interface AuditLogResponse {
  id: number;
  actorId: number | null;
  actorEmail: string | null;
  action: AuditAction;
  entityType: string | null;
  entityId: number | null;
  description: string | null;
  createdAt: string;
}

export interface AuditLogParams {
  actorId?: number;
  action?: AuditAction;
  entityType?: string;
  page?: number;
  size?: number;
}

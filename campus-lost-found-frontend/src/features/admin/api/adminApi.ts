import { axiosClient, unwrapApiResponse } from "@/api/axiosClient";
import { endpoints } from "@/api/endpoints";
import type { PageResponse } from "@/types/api";
import type {
  AdminDashboardResponse,
  AdminUserResponse,
  AdminUsersParams,
  AuditLogParams,
  AuditLogResponse,
  CreateCategoryRequest,
  CreateUniversityRequest,
  UpdateCategoryRequest,
  UpdateUniversityRequest,
  UpdateUserRoleRequest,
  UpdateUserStatusRequest,
} from "@/features/admin/types/admin.types";
import type {
  CategoryResponse,
  UniversityResponse,
} from "@/features/items/types/item.types";

export function getAdminDashboard() {
  return unwrapApiResponse<AdminDashboardResponse>(
    axiosClient.get(endpoints.admin.dashboard),
  );
}

export function getAdminUsers(params: AdminUsersParams = {}) {
  const keyword = params.keyword?.trim();

  return unwrapApiResponse<PageResponse<AdminUserResponse>>(
    axiosClient.get(endpoints.admin.users, {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        keyword: keyword || "%",
        ...(params.role ? { role: params.role } : {}),
        ...(params.accountStatus
          ? { accountStatus: params.accountStatus }
          : {}),
      },
    }),
  );
}

export function updateAdminUserStatus(
  userId: number | string,
  request: UpdateUserStatusRequest,
) {
  return unwrapApiResponse<AdminUserResponse>(
    axiosClient.patch(endpoints.admin.updateUserStatus(userId), request),
  );
}

export function updateAdminUserRole(
  userId: number | string,
  request: UpdateUserRoleRequest,
) {
  return unwrapApiResponse<AdminUserResponse>(
    axiosClient.patch(endpoints.admin.updateUserRole(userId), request),
  );
}

export function createAdminCategory(request: CreateCategoryRequest) {
  return unwrapApiResponse<CategoryResponse>(
    axiosClient.post(endpoints.admin.categories, request),
  );
}

export function updateAdminCategory(
  categoryId: number | string,
  request: UpdateCategoryRequest,
) {
  return unwrapApiResponse<CategoryResponse>(
    axiosClient.patch(endpoints.admin.updateCategory(categoryId), request),
  );
}

export function getAdminUniversities() {
  return unwrapApiResponse<UniversityResponse[]>(
    axiosClient.get(endpoints.admin.universities),
  );
}

export function createAdminUniversity(request: CreateUniversityRequest) {
  return unwrapApiResponse<UniversityResponse>(
    axiosClient.post(endpoints.admin.universities, request),
  );
}

export function updateAdminUniversity(
  universityId: number | string,
  request: UpdateUniversityRequest,
) {
  return unwrapApiResponse<UniversityResponse>(
    axiosClient.patch(endpoints.admin.updateUniversity(universityId), request),
  );
}

export function deleteAdminUniversity(universityId: number | string) {
  return unwrapApiResponse<UniversityResponse>(
    axiosClient.delete(endpoints.admin.deleteUniversity(universityId)),
  );
}

export function getAuditLogs(params: AuditLogParams = {}) {
  return unwrapApiResponse<PageResponse<AuditLogResponse>>(
    axiosClient.get(endpoints.admin.auditLogs, {
      params: {
        page: 0,
        size: 20,
        ...params,
      },
    }),
  );
}

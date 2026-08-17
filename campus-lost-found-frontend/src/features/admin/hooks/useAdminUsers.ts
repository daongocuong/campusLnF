import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus,
} from "@/features/admin/api/adminApi";
import type {
  AdminUsersParams,
  UpdateUserRoleRequest,
  UpdateUserStatusRequest,
} from "@/features/admin/types/admin.types";
import { retryServerErrors } from "@/features/conversations/utils/queryRetry";

export function useAdminUsers(params: AdminUsersParams) {
  return useQuery({
    queryKey: ["admin", "users", params],
    queryFn: () => getAdminUsers(params),
    retry: retryServerErrors,
    staleTime: 20_000,
  });
}

function useInvalidateUsers() {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] }),
    ]);
  };
}

export function useUpdateAdminUserStatus() {
  const invalidate = useInvalidateUsers();

  return useMutation({
    mutationFn: ({
      request,
      userId,
    }: {
      request: UpdateUserStatusRequest;
      userId: number;
    }) => updateAdminUserStatus(userId, request),
    onSuccess: invalidate,
  });
}

export function useUpdateAdminUserRole() {
  const invalidate = useInvalidateUsers();

  return useMutation({
    mutationFn: ({
      request,
      userId,
    }: {
      request: UpdateUserRoleRequest;
      userId: number;
    }) => updateAdminUserRole(userId, request),
    onSuccess: invalidate,
  });
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  approveStaffItem,
  deleteStaffItem,
  getPendingStaffItems,
  getStaffItems,
  hideStaffItem,
  rejectStaffItem,
} from "@/features/staff/api/staffApi";
import type {
  ModerationScope,
  RejectItemRequest,
  StaffItemsParams,
} from "@/features/staff/types/staff.types";
import { retryServerErrors } from "@/features/conversations/utils/queryRetry";

export function useStaffItems(
  params: StaffItemsParams,
  scope: ModerationScope = "staff",
) {
  return useQuery({
    queryKey: [scope, "items", params],
    queryFn: () => getStaffItems(params, scope),
    retry: retryServerErrors,
    staleTime: 20_000,
  });
}

export function usePendingStaffItems(
  params: Pick<StaffItemsParams, "page" | "size"> = {},
  scope: ModerationScope = "staff",
) {
  return useQuery({
    queryKey: [scope, "items", "pending", params],
    queryFn: () => getPendingStaffItems(params, scope),
    retry: retryServerErrors,
    staleTime: 20_000,
  });
}

function useInvalidateStaffItems(scope: ModerationScope) {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: [scope, "items"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["items"] }),
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
    ]);
  };
}

export function useApproveStaffItem(scope: ModerationScope = "staff") {
  const invalidate = useInvalidateStaffItems(scope);

  return useMutation({
    mutationFn: (id: number) => approveStaffItem(id, scope),
    onSuccess: invalidate,
  });
}

export function useRejectStaffItem(scope: ModerationScope = "staff") {
  const invalidate = useInvalidateStaffItems(scope);

  return useMutation({
    mutationFn: ({ id, request }: { id: number; request: RejectItemRequest }) =>
      rejectStaffItem(id, request, scope),
    onSuccess: invalidate,
  });
}

export function useHideStaffItem(scope: ModerationScope = "staff") {
  const invalidate = useInvalidateStaffItems(scope);

  return useMutation({
    mutationFn: (id: number) => hideStaffItem(id, scope),
    onSuccess: invalidate,
  });
}

export function useDeleteStaffItem(scope: ModerationScope = "staff") {
  const invalidate = useInvalidateStaffItems(scope);

  return useMutation({
    mutationFn: (id: number) => deleteStaffItem(id, scope),
    onSuccess: invalidate,
  });
}

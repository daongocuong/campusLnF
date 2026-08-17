import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  dismissStaffReport,
  getStaffReports,
  resolveStaffReport,
  reviewStaffReport,
} from "@/features/staff/api/staffApi";
import type {
  ReviewReportRequest,
  StaffReportsParams,
} from "@/features/staff/types/staff.types";
import { retryServerErrors } from "@/features/conversations/utils/queryRetry";

export function useStaffReports(params: StaffReportsParams) {
  return useQuery({
    queryKey: ["staff", "reports", params],
    queryFn: () => getStaffReports(params),
    retry: retryServerErrors,
    staleTime: 20_000,
  });
}

function useInvalidateStaffReports() {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["staff", "reports"] }),
      queryClient.invalidateQueries({ queryKey: ["reports"] }),
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] }),
    ]);
  };
}

export function useReviewStaffReport() {
  const invalidate = useInvalidateStaffReports();

  return useMutation({
    mutationFn: ({ id, request }: { id: number; request: ReviewReportRequest }) =>
      reviewStaffReport(id, request),
    onSuccess: invalidate,
  });
}

export function useResolveStaffReport() {
  const invalidate = useInvalidateStaffReports();

  return useMutation({
    mutationFn: (id: number) => resolveStaffReport(id),
    onSuccess: invalidate,
  });
}

export function useDismissStaffReport() {
  const invalidate = useInvalidateStaffReports();

  return useMutation({
    mutationFn: (id: number) => dismissStaffReport(id),
    onSuccess: invalidate,
  });
}

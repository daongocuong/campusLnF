import { useQuery } from "@tanstack/react-query";
import { getAdminDashboard } from "@/features/admin/api/adminApi";
import { retryServerErrors } from "@/features/conversations/utils/queryRetry";

export function useAdminDashboard() {
  return useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: getAdminDashboard,
    retry: retryServerErrors,
    staleTime: 20_000,
  });
}

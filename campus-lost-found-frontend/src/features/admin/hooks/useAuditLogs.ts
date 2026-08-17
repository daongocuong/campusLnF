import { useQuery } from "@tanstack/react-query";
import { getAuditLogs } from "@/features/admin/api/adminApi";
import type { AuditLogParams } from "@/features/admin/types/admin.types";
import { retryServerErrors } from "@/features/conversations/utils/queryRetry";

export function useAuditLogs(params: AuditLogParams) {
  return useQuery({
    queryKey: ["admin", "audit-logs", params],
    queryFn: () => getAuditLogs(params),
    retry: retryServerErrors,
    staleTime: 20_000,
  });
}

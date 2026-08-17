import { useInfiniteQuery } from "@tanstack/react-query";
import { getMyReports } from "@/features/reports/api/reportApi";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { retryServerErrors } from "@/features/conversations/utils/queryRetry";

const reportPageSize = 20;

export function useMyReports() {
  const { isAuthenticated } = useAuth();

  return useInfiniteQuery({
    queryKey: ["reports", "me", { size: reportPageSize }],
    queryFn: ({ pageParam }) =>
      getMyReports({
        page: Number(pageParam),
        size: reportPageSize,
      }),
    enabled: isAuthenticated,
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.page + 1,
    retry: retryServerErrors,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
  });
}

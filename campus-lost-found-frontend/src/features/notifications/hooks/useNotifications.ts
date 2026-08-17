import { useInfiniteQuery } from "@tanstack/react-query";
import { getNotifications } from "@/features/notifications/api/notificationApi";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { retryServerErrors } from "@/features/conversations/utils/queryRetry";

const notificationPageSize = 20;

export function useNotifications(options: { enabled?: boolean; size?: number } = {}) {
  const { isAuthenticated } = useAuth();
  const size = options.size ?? notificationPageSize;

  return useInfiniteQuery({
    queryKey: ["notifications", "list", { size }],
    queryFn: ({ pageParam }) =>
      getNotifications({
        page: Number(pageParam),
        size,
      }),
    enabled: isAuthenticated && (options.enabled ?? true),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.page + 1,
    retry: retryServerErrors,
    staleTime: 10_000,
    gcTime: 5 * 60_000,
  });
}

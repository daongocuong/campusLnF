import { useQuery } from "@tanstack/react-query";
import { getUnreadNotificationCount } from "@/features/notifications/api/notificationApi";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { retryServerErrors } from "@/features/conversations/utils/queryRetry";

export function useUnreadNotificationCount() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: getUnreadNotificationCount,
    enabled: isAuthenticated,
    retry: retryServerErrors,
    staleTime: 10_000,
    gcTime: 5 * 60_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });
}

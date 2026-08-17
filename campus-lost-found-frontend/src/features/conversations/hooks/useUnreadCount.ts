import { useQuery } from "@tanstack/react-query";
import { getUnreadCount } from "@/features/conversations/api/conversationApi";
import { retryServerErrors } from "@/features/conversations/utils/queryRetry";
import { useAuth } from "@/features/auth/hooks/useAuth";

export function useUnreadCount() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["conversations", "unread-count"],
    queryFn: getUnreadCount,
    enabled: isAuthenticated,
    retry: retryServerErrors,
    staleTime: 10_000,
    gcTime: 5 * 60_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });
}

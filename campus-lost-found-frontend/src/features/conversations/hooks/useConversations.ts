import { useInfiniteQuery } from "@tanstack/react-query";
import { getConversations } from "@/features/conversations/api/conversationApi";
import { retryServerErrors } from "@/features/conversations/utils/queryRetry";
import { useAuth } from "@/features/auth/hooks/useAuth";

const conversationPageSize = 20;

export function useConversations() {
  const { isAuthenticated } = useAuth();

  return useInfiniteQuery({
    queryKey: ["conversations", "list", { size: conversationPageSize }],
    queryFn: ({ pageParam }) =>
      getConversations({
        page: Number(pageParam),
        size: conversationPageSize,
      }),
    enabled: isAuthenticated,
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.page + 1,
    retry: retryServerErrors,
    staleTime: 10_000,
    gcTime: 5 * 60_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });
}

import { useInfiniteQuery } from "@tanstack/react-query";
import { getMessages } from "@/features/conversations/api/conversationApi";
import { retryServerErrors } from "@/features/conversations/utils/queryRetry";
import { useAuth } from "@/features/auth/hooks/useAuth";

const messagePageSize = 20;

export function useConversationMessages(conversationId: number | undefined) {
  const { isAuthenticated } = useAuth();

  return useInfiniteQuery({
    queryKey: ["conversations", conversationId, "messages", { size: messagePageSize }],
    queryFn: ({ pageParam }) =>
      getMessages(conversationId ?? 0, {
        page: Number(pageParam),
        size: messagePageSize,
      }),
    enabled: isAuthenticated && Boolean(conversationId),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.page + 1,
    retry: retryServerErrors,
    staleTime: 5_000,
    gcTime: 5 * 60_000,
    refetchInterval: 4_000,
    refetchIntervalInBackground: false,
  });
}

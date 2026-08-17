import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markConversationRead } from "@/features/conversations/api/conversationApi";

export function useMarkConversationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversationId: number) => markConversationRead(conversationId),
    onSuccess: async (_data, conversationId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["conversations", conversationId, "messages"],
        }),
        queryClient.invalidateQueries({ queryKey: ["conversations", "list"] }),
        queryClient.invalidateQueries({
          queryKey: ["conversations", "unread-count"],
        }),
      ]);
    },
  });
}

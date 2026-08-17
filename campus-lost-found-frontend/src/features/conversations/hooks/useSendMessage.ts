import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sendMessage } from "@/features/conversations/api/conversationApi";

export function useSendMessage(conversationId: number | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content: string) =>
      sendMessage(conversationId ?? 0, { content }),
    onSuccess: async () => {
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

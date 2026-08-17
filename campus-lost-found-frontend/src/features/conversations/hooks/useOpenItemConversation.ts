import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { startConversationByItem } from "@/features/conversations/api/conversationApi";

export function useOpenItemConversation() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: number | string) => startConversationByItem(itemId),
    onSuccess: async (conversation) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["conversations", "list"] }),
        queryClient.invalidateQueries({
          queryKey: ["conversations", "unread-count"],
        }),
      ]);
      navigate(`/messages/${conversation.id}`);
    },
  });
}

import { MessageCircle, RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Button } from "@/components/ui/button";
import { ConversationHeader } from "@/features/conversations/components/ConversationHeader";
import { MessageComposer } from "@/features/conversations/components/MessageComposer";
import { MessageList } from "@/features/conversations/components/MessageList";
import { useConversationMessages } from "@/features/conversations/hooks/useConversationMessages";
import { useMarkConversationRead } from "@/features/conversations/hooks/useMarkConversationRead";
import { useSendMessage } from "@/features/conversations/hooks/useSendMessage";
import type {
  ConversationResponse,
  MessageResponse,
} from "@/features/conversations/types/conversation.types";
import { canSendInConversation } from "@/features/conversations/utils/chatRules";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getApiErrorMessage } from "@/utils/apiError";
import { useEffect, useMemo } from "react";

interface ConversationThreadProps {
  conversation: ConversationResponse | null;
  selectedConversationId?: number;
}

function dedupeMessages(messages: MessageResponse[]) {
  const seen = new Set<number>();
  return messages.filter((message) => {
    if (seen.has(message.id)) {
      return false;
    }

    seen.add(message.id);
    return true;
  });
}

function disabledReason(conversation: ConversationResponse | null) {
  if (!conversation) {
    return "Đang tải thông tin hội thoại trước khi gửi tin nhắn.";
  }

  if (conversation.status !== "ACTIVE") {
    return "Cuộc trò chuyện này không còn hoạt động.";
  }

  if (conversation.item.status !== "ACTIVE") {
    return "Cuộc trò chuyện này đang ở chế độ chỉ đọc vì bài đăng không còn hoạt động.";
  }

  if (conversation.item.moderationStatus !== "VISIBLE") {
    return "Cuộc trò chuyện này đang ở chế độ chỉ đọc vì bài đăng không còn hiển thị.";
  }

  return undefined;
}

export function ConversationThread({
  conversation,
  selectedConversationId,
}: ConversationThreadProps) {
  const { user } = useAuth();
  const messagesQuery = useConversationMessages(selectedConversationId);
  const sendMessageMutation = useSendMessage(selectedConversationId);
  const { mutate: markRead } = useMarkConversationRead();
  const currentUserId = user?.id ?? 0;
  const messages = useMemo(
    () =>
      dedupeMessages(
        messagesQuery.data?.pages
          .slice()
          .reverse()
          .flatMap((page) => page.content) ?? [],
      ),
    [messagesQuery.data],
  );
  const latestMessageId = messages.at(-1)?.id;
  const sendable = canSendInConversation(conversation);
  const reason = disabledReason(conversation);

  useEffect(() => {
    if (selectedConversationId) {
      markRead(selectedConversationId);
    }
  }, [latestMessageId, markRead, selectedConversationId]);

  if (!selectedConversationId) {
    return (
      <section className="hidden h-full min-h-[520px] rounded-xl border bg-card shadow-card md:grid md:place-items-center">
        <EmptyState
          className="border-0 shadow-none"
          description="Chọn một hội thoại bên trái để đọc và gửi tin nhắn."
          icon={MessageCircle}
          title="Chọn một cuộc trò chuyện"
        />
      </section>
    );
  }

  return (
    <section className="flex h-[calc(100vh-8.5rem)] min-h-[560px] flex-col overflow-hidden rounded-xl border bg-card shadow-card md:h-full">
      <ConversationHeader conversation={conversation} />

      {messagesQuery.isError ? (
        <div className="p-4">
          <ErrorState
            action={
              <Button
                onClick={() => void messagesQuery.refetch()}
                type="button"
                variant="outline"
              >
                <RefreshCw aria-hidden="true" className="h-4 w-4" />
                Thử lại
              </Button>
            }
            message={getApiErrorMessage(messagesQuery.error)}
            title="Không thể tải tin nhắn"
          />
        </div>
      ) : (
        <MessageList
          conversationId={selectedConversationId}
          currentUserId={currentUserId}
          hasOlderMessages={Boolean(messagesQuery.hasNextPage)}
          isFetchingOlderMessages={messagesQuery.isFetchingNextPage}
          isLoading={messagesQuery.isPending}
          messages={messages}
          onLoadOlderMessages={() => void messagesQuery.fetchNextPage()}
        />
      )}

      <MessageComposer
        disabled={!sendable}
        disabledReason={reason}
        isSending={sendMessageMutation.isPending}
        onSend={async (content) => {
          await sendMessageMutation.mutateAsync(content);
        }}
      />
    </section>
  );
}

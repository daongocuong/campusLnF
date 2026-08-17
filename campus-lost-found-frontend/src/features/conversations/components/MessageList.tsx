import { Loader2, MessageSquareText } from "lucide-react";
import { useEffect, useRef } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadingState } from "@/components/feedback/LoadingState";
import { Button } from "@/components/ui/button";
import { MessageBubble } from "@/features/conversations/components/MessageBubble";
import type { MessageResponse } from "@/features/conversations/types/conversation.types";

interface MessageListProps {
  conversationId?: number;
  currentUserId: number;
  hasOlderMessages: boolean;
  isFetchingOlderMessages: boolean;
  isLoading: boolean;
  messages: MessageResponse[];
  onLoadOlderMessages: () => void;
}

export function MessageList({
  conversationId,
  currentUserId,
  hasOlderMessages,
  isFetchingOlderMessages,
  isLoading,
  messages,
  onLoadOlderMessages,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const latestMessageId = messages.at(-1)?.id;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [conversationId, latestMessageId]);

  if (isLoading) {
    return (
      <div className="p-4">
        <LoadingState label="Đang tải tin nhắn" />
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-background/60 p-3">
      {hasOlderMessages ? (
        <div className="mb-3 flex justify-center">
          <Button
            disabled={isFetchingOlderMessages}
            onClick={onLoadOlderMessages}
            size="sm"
            type="button"
            variant="outline"
          >
            {isFetchingOlderMessages ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : null}
            Tải tin nhắn cũ hơn
          </Button>
        </div>
      ) : null}

      {messages.length === 0 ? (
        <EmptyState
          className="shadow-none"
          description="Hãy trao đổi các đặc điểm cần thiết để xác minh món đồ. Không gửi mật khẩu, mã PIN hoặc thông tin tài chính nhạy cảm."
          icon={MessageSquareText}
          title="Bắt đầu cuộc trò chuyện"
        />
      ) : (
        <ul className="space-y-3">
          {messages.map((message) => (
            <MessageBubble
              currentUserId={currentUserId}
              key={message.id}
              message={message}
            />
          ))}
        </ul>
      )}

      <div ref={bottomRef} />
    </div>
  );
}

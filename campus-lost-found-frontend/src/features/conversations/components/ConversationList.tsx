import { Loader2, MessageCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadingState } from "@/components/feedback/LoadingState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConversationEmptyState } from "@/features/conversations/components/ConversationEmptyState";
import { ConversationListItem } from "@/features/conversations/components/ConversationListItem";
import type { ConversationResponse } from "@/features/conversations/types/conversation.types";

interface ConversationListProps {
  conversations: ConversationResponse[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isLoading: boolean;
  onFetchNextPage: () => void;
  selectedConversationId?: number;
}

function matchesQuery(conversation: ConversationResponse, query: string) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return true;
  }

  const participant = conversation.otherUser ?? conversation.otherParticipant;
  const haystack = [
    participant?.fullName,
    conversation.item.title,
    conversation.lastMessage?.content,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(normalizedQuery);
}

export function ConversationList({
  conversations,
  hasNextPage,
  isFetchingNextPage,
  isLoading,
  onFetchNextPage,
  selectedConversationId,
}: ConversationListProps) {
  const [query, setQuery] = useState("");
  const filteredConversations = useMemo(
    () => conversations.filter((conversation) => matchesQuery(conversation, query)),
    [conversations, query],
  );

  if (isLoading) {
    return <LoadingState label="Đang tải hội thoại" />;
  }

  if (conversations.length === 0) {
    return <ConversationEmptyState />;
  }

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border bg-card shadow-card">
      <div className="border-b p-3">
        <h2 className="text-base font-semibold text-foreground">Tin nhắn</h2>
        <div className="relative mt-3">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="Tìm hội thoại"
            className="h-10 rounded-full bg-secondary pl-9"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm theo tên hoặc bài đăng"
            value={query}
          />
        </div>
      </div>

      {filteredConversations.length === 0 ? (
        <EmptyState
          className="m-3 shadow-none"
          description="Thử từ khóa ngắn hơn hoặc xóa bộ lọc hiện tại."
          icon={MessageCircle}
          title="Không tìm thấy hội thoại"
        />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          <div className="space-y-1">
            {filteredConversations.map((conversation) => (
              <ConversationListItem
                conversation={conversation}
                key={conversation.id}
                selected={conversation.id === selectedConversationId}
              />
            ))}
          </div>
        </div>
      )}

      {hasNextPage ? (
        <div className="border-t p-3">
          <Button
            className="w-full"
            disabled={isFetchingNextPage}
            onClick={onFetchNextPage}
            type="button"
            variant="outline"
          >
            {isFetchingNextPage ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : null}
            Tải thêm hội thoại
          </Button>
        </div>
      ) : null}
    </section>
  );
}

import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { UserAvatar } from "@/components/common/UserAvatar";
import { Button } from "@/components/ui/button";
import type { ConversationResponse } from "@/features/conversations/types/conversation.types";
import { ItemStatusBadge } from "@/features/items/components/ItemStatusBadge";
import { PostTypeBadge } from "@/features/items/components/PostTypeBadge";

interface ConversationHeaderProps {
  conversation: ConversationResponse | null;
}

export function ConversationHeader({ conversation }: ConversationHeaderProps) {
  const participant = conversation?.otherUser ?? conversation?.otherParticipant;
  const participantName = participant?.fullName ?? "Hội thoại";

  return (
    <header className="flex min-h-16 items-center gap-3 border-b bg-card p-3">
      <Button
        aria-label="Quay lại danh sách tin nhắn"
        asChild
        className="md:hidden"
        size="icon"
        variant="ghost"
      >
        <Link to="/messages">
          <ArrowLeft aria-hidden="true" className="h-5 w-5" />
        </Link>
      </Button>

      <UserAvatar className="h-10 w-10" name={participantName} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">
          {participantName}
        </p>
        {conversation ? (
          <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2">
            <PostTypeBadge type={conversation.item.postType} />
            <Link
              className="min-w-0 truncate text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              to={`/items/${conversation.item.id}`}
            >
              {conversation.item.title}
            </Link>
            {conversation.item.status !== "ACTIVE" ? (
              <ItemStatusBadge status={conversation.item.status} />
            ) : null}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Đang tải thông tin hội thoại
          </p>
        )}
      </div>
    </header>
  );
}

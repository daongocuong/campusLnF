import { ImageIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/common/UserAvatar";
import type { ConversationResponse } from "@/features/conversations/types/conversation.types";
import { PostTypeBadge } from "@/features/items/components/PostTypeBadge";
import { resolveAssetUrl } from "@/features/items/utils/assetUrl";
import { cn } from "@/utils/cn";
import { formatRelativeTime } from "@/utils/format";

interface ConversationListItemProps {
  conversation: ConversationResponse;
  selected: boolean;
}

function previewText(conversation: ConversationResponse) {
  if (!conversation.lastMessage) {
    return "Chưa có tin nhắn";
  }

  return conversation.lastMessage.content;
}

export function ConversationListItem({
  conversation,
  selected,
}: ConversationListItemProps) {
  const participant = conversation.otherUser ?? conversation.otherParticipant;
  const participantName = participant?.fullName ?? "Người dùng Campus";
  const thumbnailUrl = resolveAssetUrl(conversation.item.thumbnailUrl);

  return (
    <Link
      aria-current={selected ? "page" : undefined}
      className={cn(
        "flex min-w-0 gap-3 rounded-md p-3 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected && "bg-accent text-accent-foreground",
      )}
      to={`/messages/${conversation.id}`}
    >
      <div className="relative shrink-0">
        <UserAvatar className="h-11 w-11" name={participantName} />
        {thumbnailUrl ? (
          <img
            alt=""
            className="absolute -bottom-1 -right-1 h-5 w-5 rounded border bg-card object-cover"
            src={thumbnailUrl}
          />
        ) : (
          <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded border bg-card text-muted-foreground">
            <ImageIcon aria-hidden="true" className="h-3 w-3" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex min-w-0 items-start justify-between gap-2">
          <p className="truncate text-sm font-semibold text-foreground">
            {participantName}
          </p>
          {conversation.lastMessageAt ? (
            <span className="shrink-0 text-[11px] text-muted-foreground">
              {formatRelativeTime(conversation.lastMessageAt)}
            </span>
          ) : null}
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <PostTypeBadge type={conversation.item.postType} />
          <span className="truncate text-xs font-medium text-muted-foreground">
            {conversation.item.title}
          </span>
        </div>
        <div className="flex min-w-0 items-center justify-between gap-2">
          <p className="truncate text-xs text-muted-foreground">
            {previewText(conversation)}
          </p>
          {conversation.unreadCount > 0 ? (
            <Badge className="shrink-0 rounded-full px-2" variant="default">
              {conversation.unreadCount}
            </Badge>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

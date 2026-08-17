import type { MessageResponse } from "@/features/conversations/types/conversation.types";
import { cn } from "@/utils/cn";
import { formatDateTime } from "@/utils/format";

interface MessageBubbleProps {
  currentUserId: number;
  message: MessageResponse;
}

function formatMessageTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) {
    return new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  return formatDateTime(date);
}

export function MessageBubble({ currentUserId, message }: MessageBubbleProps) {
  const mine = message.mine || message.senderId === currentUserId;
  const senderName = message.sender?.fullName ?? message.senderName;

  return (
    <li className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-[78%] space-y-1", mine && "text-right")}>
        {!mine ? (
          <p className="px-1 text-[11px] font-medium text-muted-foreground">
            {senderName}
          </p>
        ) : null}
        <div
          className={cn(
            "rounded-2xl px-3 py-2 text-sm leading-6 shadow-sm [overflow-wrap:anywhere] whitespace-pre-wrap",
            mine
              ? "rounded-br-md bg-primary text-primary-foreground"
              : "rounded-bl-md bg-secondary text-secondary-foreground",
          )}
        >
          {message.content}
        </div>
        <time
          className="block px-1 text-[11px] text-muted-foreground"
          dateTime={message.createdAt}
        >
          {formatMessageTime(message.createdAt)}
        </time>
      </div>
    </li>
  );
}

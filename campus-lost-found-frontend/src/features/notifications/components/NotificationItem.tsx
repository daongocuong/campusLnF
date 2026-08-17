import {
  Bell,
  CircleCheck,
  FileCheck2,
  Flag,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { NotificationResponse } from "@/features/notifications/types/notification.types";
import { useMarkNotificationRead } from "@/features/notifications/hooks/useNotificationMutations";
import { getNotificationTarget } from "@/features/notifications/utils/notificationTarget";
import { cn } from "@/utils/cn";
import { formatRelativeTime } from "@/utils/format";

interface NotificationItemProps {
  notification: NotificationResponse;
  compact?: boolean;
  onNavigate?: () => void;
}

const notificationIcons = {
  MATCH_FOUND: Sparkles,
  NEW_MESSAGE: MessageCircle,
  ITEM_MODERATED: FileCheck2,
  REPORT_STATUS_CHANGED: Flag,
  SYSTEM: Bell,
} satisfies Record<NotificationResponse["notificationType"], typeof Bell>;

function getNotificationMessage(notification: NotificationResponse) {
  return notification.message || notification.content;
}

export function NotificationItem({
  compact = false,
  notification,
  onNavigate,
}: NotificationItemProps) {
  const navigate = useNavigate();
  const markReadMutation = useMarkNotificationRead();
  const Icon = notificationIcons[notification.notificationType] ?? Bell;

  async function handleClick() {
    if (!notification.read) {
      void markReadMutation.mutateAsync(notification.id);
    }

    onNavigate?.();
    navigate(getNotificationTarget(notification));
  }

  return (
    <button
      className={cn(
        "flex w-full min-w-0 gap-3 rounded-md p-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        !notification.read && "bg-primary/5",
        compact ? "items-start" : "items-start",
      )}
      onClick={() => void handleClick()}
      type="button"
    >
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
        <Icon aria-hidden="true" className="h-5 w-5" />
        {!notification.read ? (
          <span
            aria-label="Chưa đọc"
            className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-card bg-primary"
          />
        ) : null}
      </span>

      <span className="min-w-0 flex-1 space-y-1">
        <span
          className={cn(
            "block truncate text-sm text-foreground",
            !notification.read && "font-semibold",
          )}
        >
          {notification.title}
        </span>
        <span
          className={cn(
            "block text-sm leading-5 text-muted-foreground",
            compact ? "line-clamp-2" : "break-words",
          )}
        >
          {getNotificationMessage(notification)}
        </span>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <time dateTime={notification.createdAt}>
            {formatRelativeTime(notification.createdAt)}
          </time>
          {notification.read ? (
            <>
              <span aria-hidden="true">-</span>
              <CircleCheck aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Đã đọc</span>
            </>
          ) : null}
        </span>
      </span>
    </button>
  );
}

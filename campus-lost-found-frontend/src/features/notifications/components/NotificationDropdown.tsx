import { Bell, CheckCheck, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Button } from "@/components/ui/button";
import { NotificationItem } from "@/features/notifications/components/NotificationItem";
import { NotificationSkeleton } from "@/features/notifications/components/NotificationSkeleton";
import { useMarkAllNotificationsRead } from "@/features/notifications/hooks/useNotificationMutations";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { useUnreadNotificationCount } from "@/features/notifications/hooks/useUnreadNotificationCount";
import { getApiErrorMessage } from "@/utils/apiError";

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { data: unreadData } = useUnreadNotificationCount();
  const unreadCount = unreadData?.unreadCount ?? 0;
  const notificationsQuery = useNotifications({ enabled: open, size: 8 });
  const markAllMutation = useMarkAllNotificationsRead();
  const notifications =
    notificationsQuery.data?.pages.flatMap((page) => page.content) ?? [];

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <Button
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={
          unreadCount > 0
            ? `Thông báo, ${unreadCount} thông báo chưa đọc`
            : "Thông báo"
        }
        onClick={() => setOpen((value) => !value)}
        size="icon"
        type="button"
        variant="ghost"
      >
        <span className="relative">
          <Bell aria-hidden="true" className="h-5 w-5" />
          {unreadCount > 0 ? (
            <span className="absolute -right-2 -top-2 grid min-h-5 min-w-5 place-items-center rounded-full bg-destructive px-1 text-[11px] font-bold leading-none text-destructive-foreground">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          ) : null}
        </span>
      </Button>

      {open ? (
        <div
          className="absolute right-0 top-12 z-50 w-[min(calc(100vw-1.5rem),380px)] overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-raised"
          role="dialog"
        >
          <header className="flex items-center justify-between gap-3 border-b p-3">
            <h2 className="text-base font-semibold text-foreground">
              Thông báo
            </h2>
            <Button
              disabled={unreadCount === 0 || markAllMutation.isPending}
              onClick={() => void markAllMutation.mutateAsync()}
              size="sm"
              type="button"
              variant="ghost"
            >
              <CheckCheck aria-hidden="true" className="h-4 w-4" />
              Đọc tất cả
            </Button>
          </header>

          <div className="max-h-[460px] overflow-y-auto p-2">
            {notificationsQuery.isPending ? (
              <div className="space-y-1">
                <NotificationSkeleton />
                <NotificationSkeleton />
                <NotificationSkeleton />
              </div>
            ) : null}

            {notificationsQuery.isError ? (
              <ErrorState
                action={
                  <Button
                    onClick={() => void notificationsQuery.refetch()}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <RefreshCw aria-hidden="true" className="h-4 w-4" />
                    Thử lại
                  </Button>
                }
                message={getApiErrorMessage(notificationsQuery.error)}
                title="Không thể tải thông báo"
              />
            ) : null}

            {!notificationsQuery.isPending &&
            !notificationsQuery.isError &&
            notifications.length === 0 ? (
              <EmptyState
                className="border-0 shadow-none"
                description="Thông báo về gợi ý phù hợp, tin nhắn và trạng thái báo cáo sẽ xuất hiện tại đây."
                icon={Bell}
                title="Bạn chưa có thông báo nào"
              />
            ) : null}

            {notifications.length > 0 ? (
              <div className="space-y-1">
                {notifications.map((notification) => (
                  <NotificationItem
                    compact
                    key={notification.id}
                    notification={notification}
                    onNavigate={() => setOpen(false)}
                  />
                ))}
              </div>
            ) : null}
          </div>

          <footer className="border-t p-2">
            <Button
              asChild
              className="w-full"
              onClick={() => setOpen(false)}
              variant="ghost"
            >
              <Link to="/notifications">Xem tất cả thông báo</Link>
            </Button>
          </footer>
        </div>
      ) : null}
    </div>
  );
}

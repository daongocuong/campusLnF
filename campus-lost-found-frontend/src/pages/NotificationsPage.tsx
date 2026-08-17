import { Bell, CheckCheck, RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { NotificationItem } from "@/features/notifications/components/NotificationItem";
import { NotificationSkeleton } from "@/features/notifications/components/NotificationSkeleton";
import { useMarkAllNotificationsRead } from "@/features/notifications/hooks/useNotificationMutations";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { useUnreadNotificationCount } from "@/features/notifications/hooks/useUnreadNotificationCount";
import { getApiErrorMessage } from "@/utils/apiError";

export function NotificationsPage() {
  const notificationsQuery = useNotifications();
  const { data: unreadData } = useUnreadNotificationCount();
  const markAllMutation = useMarkAllNotificationsRead();
  const unreadCount = unreadData?.unreadCount ?? 0;
  const notifications =
    notificationsQuery.data?.pages.flatMap((page) => page.content) ?? [];

  return (
    <PageContainer>
      <PageHeader
        action={
          <Button
            disabled={unreadCount === 0 || markAllMutation.isPending}
            onClick={() => void markAllMutation.mutateAsync()}
            type="button"
            variant="outline"
          >
            <CheckCheck aria-hidden="true" className="h-4 w-4" />
            Đánh dấu tất cả đã đọc
          </Button>
        }
        description="Thông báo về tin nhắn, gợi ý phù hợp, kiểm duyệt và trạng thái báo cáo."
        title="Thông báo"
      />

      {notificationsQuery.isPending ? (
        <section
          aria-label="Đang tải thông báo"
          className="rounded-lg border bg-card p-2 shadow-card"
        >
          <NotificationSkeleton />
          <NotificationSkeleton />
          <NotificationSkeleton />
        </section>
      ) : null}

      {notificationsQuery.isError ? (
        <ErrorState
          action={
            <Button
              onClick={() => void notificationsQuery.refetch()}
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
          description="Thông báo về gợi ý phù hợp, tin nhắn và trạng thái báo cáo sẽ xuất hiện tại đây."
          icon={Bell}
          title="Bạn chưa có thông báo nào"
        />
      ) : null}

      {notifications.length > 0 ? (
        <section
          aria-label="Danh sách thông báo"
          className="rounded-lg border bg-card p-2 shadow-card"
        >
          <div className="space-y-1">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
              />
            ))}
          </div>
        </section>
      ) : null}

      {notifications.length > 0 ? (
        <div className="flex justify-center">
          {notificationsQuery.hasNextPage ? (
            <Button
              disabled={notificationsQuery.isFetchingNextPage}
              onClick={() => void notificationsQuery.fetchNextPage()}
              type="button"
              variant="outline"
            >
              {notificationsQuery.isFetchingNextPage ? (
                <RefreshCw aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : null}
              Tải thêm
            </Button>
          ) : (
            <p className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-muted-foreground">
              Đã hiển thị tất cả thông báo
            </p>
          )}
        </div>
      ) : null}
    </PageContainer>
  );
}

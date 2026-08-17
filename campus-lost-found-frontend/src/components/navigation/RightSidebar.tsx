import { Bell, Info, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NotificationItem } from "@/features/notifications/components/NotificationItem";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { PostTypeBadge } from "@/features/items/components/PostTypeBadge";
import { useItemMatches } from "@/features/matching/hooks/useItemMatches";
import { useMatchSourceItems } from "@/features/matching/hooks/useMatchSourceItems";
import { MatchScoreBadge } from "@/features/matching/components/MatchScoreBadge";

function SidebarSection({
  children,
  icon: Icon,
  title,
}: {
  children: ReactNode;
  icon: LucideIcon;
  title: string;
}) {
  return (
    <section className="rounded-xl border bg-card p-4 shadow-card">
      <div className="mb-3 flex items-center gap-2">
        <Icon aria-hidden="true" className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export function RightSidebar() {
  const notificationsQuery = useNotifications({ size: 4 });
  const notifications =
    notificationsQuery.data?.pages.flatMap((page) => page.content) ?? [];
  const sourceItemsQuery = useMatchSourceItems();
  const sourceItem = sourceItemsQuery.data?.[0];
  const matchesQuery = useItemMatches(sourceItem?.id, 0, 3);
  const matches = matchesQuery.data?.content ?? [];
  const matchesLoading = Boolean(sourceItem) && matchesQuery.isPending;

  return (
    <aside
      aria-label="Thông tin phụ"
      className="sticky top-20 hidden max-h-[calc(100vh-6rem)] space-y-4 overflow-y-auto pb-4 xl:block"
    >
      <SidebarSection icon={Sparkles} title="Gợi ý phù hợp">
        {sourceItemsQuery.isPending || matchesLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : null}

        {!sourceItemsQuery.isPending && !sourceItem ? (
          <div className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>Đăng một bài đang hoạt động để hệ thống tìm các bài đối diện.</p>
          </div>
        ) : null}

        {sourceItem && matches.length === 0 && !matchesLoading ? (
          <p className="text-sm leading-6 text-muted-foreground">
            Chưa có gợi ý phù hợp cho bài mới nhất của bạn.
          </p>
        ) : null}

        {matches.length > 0 ? (
          <div className="space-y-2">
            {matches.map((match) => (
              <Link
                className="block rounded-lg border p-3 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                key={match.itemId}
                to={`/items/${match.itemId}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {match.title}
                    </p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {match.location || "Chưa có địa điểm"}
                    </p>
                  </div>
                  <MatchScoreBadge score={match.matchScore} />
                </div>
                <div className="mt-2">
                  <PostTypeBadge type={match.postType} />
                </div>
              </Link>
            ))}
            <Button asChild className="w-full" size="sm" variant="ghost">
              <Link to={sourceItem ? `/matches?itemId=${sourceItem.id}` : "/matches"}>
                Xem tất cả gợi ý
              </Link>
            </Button>
          </div>
        ) : null}
      </SidebarSection>

      <SidebarSection icon={Bell} title="Thông báo gần đây">
        {notificationsQuery.isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : null}

        {!notificationsQuery.isPending && notifications.length === 0 ? (
          <p className="text-sm leading-6 text-muted-foreground">
            Chưa có thông báo mới về tin nhắn, kiểm duyệt hoặc gợi ý phù hợp.
          </p>
        ) : null}

        {notifications.length > 0 ? (
          <div className="-mx-2 space-y-1">
            {notifications.map((notification) => (
              <NotificationItem
                compact
                key={notification.id}
                notification={notification}
              />
            ))}
          </div>
        ) : null}
      </SidebarSection>

      <SidebarSection icon={ShieldCheck} title="An toàn khi nhận đồ">
        <p className="text-sm leading-6 text-muted-foreground">
          Hẹn gặp ở khu vực công cộng trong trường và chỉ chia sẻ thông tin cần
          thiết để xác minh món đồ.
        </p>
      </SidebarSection>

      <SidebarSection icon={Info} title="Dữ liệu hiển thị">
        <p className="text-sm leading-6 text-muted-foreground">
          Các gợi ý và thông báo trong cột này đều lấy từ API hiện có của hệ
          thống.
        </p>
      </SidebarSection>
    </aside>
  );
}

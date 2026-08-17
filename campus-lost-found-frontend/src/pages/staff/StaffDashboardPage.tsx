import {
  ClipboardCheck,
  EyeOff,
  FileWarning,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { StatCard } from "@/components/common/StatCard";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Button } from "@/components/ui/button";
import { MODERATION_STATUS_LABELS } from "@/constants/displayLabels";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ItemStatusBadge } from "@/features/items/components/ItemStatusBadge";
import { ReportStatusBadge } from "@/features/reports/components/ReportStatusBadge";
import { usePendingStaffItems, useStaffItems } from "@/features/staff/hooks/useStaffItems";
import { useStaffReports } from "@/features/staff/hooks/useStaffReports";
import { formatRelativeTime } from "@/utils/format";

export function StaffDashboardPage() {
  const queueQuery = usePendingStaffItems({ page: 0, size: 5 });
  const hiddenItemsQuery = useStaffItems({
    moderationStatus: "HIDDEN",
    page: 0,
    size: 1,
  });
  const openReportsQuery = useStaffReports({
    page: 0,
    size: 5,
    status: "OPEN",
  });

  const hasError =
    queueQuery.isError || hiddenItemsQuery.isError || openReportsQuery.isError;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          description="Bài đăng trả về từ hàng đợi kiểm duyệt của nhân viên."
          icon={ClipboardCheck}
          label="Hàng đợi kiểm duyệt"
          value={queueQuery.data?.totalElements ?? 0}
        />
        <StatCard
          description="Báo cáo người dùng đang chờ nhân viên xem xét."
          icon={FileWarning}
          label="Báo cáo đang mở"
          value={openReportsQuery.data?.totalElements ?? 0}
        />
        <StatCard
          description="Bài đăng đã bị ẩn sau thao tác kiểm duyệt."
          icon={EyeOff}
          label="Bài bị ẩn"
          value={hiddenItemsQuery.data?.totalElements ?? 0}
        />
      </section>

      {hasError ? (
        <ErrorState
          action={
            <Button
              onClick={() => {
                void queueQuery.refetch();
                void hiddenItemsQuery.refetch();
                void openReportsQuery.refetch();
              }}
              type="button"
              variant="outline"
            >
              Thử lại
            </Button>
          }
          message="Một hoặc nhiều bảng trong tổng quan nhân viên không thể tải dữ liệu."
        />
      ) : null}

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Bài kiểm duyệt gần đây</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Xem lại các bài đang hiển thị và đã ẩn trong khu vực nhân viên.
              </p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to="/staff/moderation">Mở hàng đợi</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {queueQuery.isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div className="h-14 rounded-md bg-secondary" key={index} />
                ))}
              </div>
            ) : null}
            {queueQuery.data?.content.map((item) => (
              <Link
                className="block rounded-md border p-3 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                key={item.id}
                to={`/items/${item.id}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate font-semibold">{item.title}</p>
                  <ItemStatusBadge status={item.status} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {MODERATION_STATUS_LABELS[item.moderationStatus]} - {formatRelativeTime(item.createdAt)}
                </p>
              </Link>
            ))}
            {!queueQuery.isLoading && queueQuery.data?.content.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Chưa có bài nào trong hàng đợi kiểm duyệt.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Báo cáo đang mở</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Báo cáo người dùng vẫn cần nhân viên xử lý.
              </p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to="/staff/reports">Mở báo cáo</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {openReportsQuery.isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div className="h-14 rounded-md bg-secondary" key={index} />
                ))}
              </div>
            ) : null}
            {openReportsQuery.data?.content.map((report) => (
              <Link
                className="block rounded-md border p-3 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                key={report.id}
                to="/staff/reports"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate font-semibold">
                    {report.itemTitle ?? report.item?.title ?? "Bài bị báo cáo"}
                  </p>
                  <ReportStatusBadge status={report.status} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {report.reporter?.fullName ?? "Người dùng Campus"} -{" "}
                  {formatRelativeTime(report.createdAt)}
                </p>
              </Link>
            ))}
            {!openReportsQuery.isLoading &&
            openReportsQuery.data?.content.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Không có báo cáo đang mở.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-accent text-primary">
              <ShieldCheck aria-hidden="true" className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold">Mô hình kiểm duyệt</h2>
              <p className="text-sm leading-6 text-muted-foreground">
                Hệ thống hiện hỗ trợ kiểm duyệt bài đăng theo hai trạng thái đang
                hiển thị/đã ẩn. Trạng thái chờ duyệt chưa được hỗ trợ.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { SkeletonCard } from "@/components/feedback/SkeletonCard";
import { Button } from "@/components/ui/button";
import { StaffReportCard } from "@/features/staff/components/StaffReportCard";
import { useStaffReports } from "@/features/staff/hooks/useStaffReports";
import type { ReportStatus } from "@/features/reports/types/report.types";
import { reportStatusLabels } from "@/features/reports/utils/reportLabels";
import { getApiErrorMessage } from "@/utils/apiError";

const pageSize = 10;
const reportStatuses: Array<ReportStatus | "ALL"> = [
  "ALL",
  "OPEN",
  "IN_REVIEW",
  "RESOLVED",
  "REJECTED",
];

function getReportStatusFilterLabel(value: ReportStatus | "ALL") {
  return value === "ALL" ? "Tất cả" : reportStatusLabels[value];
}

export function StaffReportsPage() {
  const [status, setStatus] = useState<ReportStatus | "ALL">("OPEN");
  const [page, setPage] = useState(0);
  const query = useStaffReports({
    page,
    size: pageSize,
    status: status === "ALL" ? undefined : status,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <section className="rounded-lg border bg-card p-4 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Xem xét báo cáo</h2>
            <p className="text-sm text-muted-foreground">
              Xem xét báo cáo người dùng và chuyển trạng thái trong khu vực nhân viên.
            </p>
          </div>
          <label className="space-y-1 text-sm font-medium">
            Trạng thái
            <select
              className="h-10 rounded-md border bg-card px-3 text-sm"
              onChange={(event) => {
                setStatus(event.target.value as ReportStatus | "ALL");
                setPage(0);
              }}
              value={status}
            >
              {reportStatuses.map((option) => (
                <option key={option} value={option}>
                  {getReportStatusFilterLabel(option)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {query.isLoading ? (
        <section aria-label="Đang tải báo cáo" className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </section>
      ) : null}

      {query.isError ? (
        <ErrorState
          action={
            <Button onClick={() => void query.refetch()} type="button" variant="outline">
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Thử lại
            </Button>
          }
          message={getApiErrorMessage(query.error)}
        />
      ) : null}

      {!query.isLoading &&
      !query.isError &&
      query.data?.content.length === 0 ? (
        <EmptyState
          description="Không có báo cáo nào khớp với trạng thái đã chọn."
          title="Không có báo cáo"
        />
      ) : null}

      {query.data?.content.length ? (
        <section aria-label="Báo cáo của nhân viên" className="space-y-4">
          <p className="text-sm font-medium text-muted-foreground">
            {query.data.totalElements} báo cáo - trang {query.data.page + 1} /{" "}
            {Math.max(query.data.totalPages, 1)}
          </p>
          {query.data.content.map((report) => (
            <StaffReportCard key={report.id} report={report} />
          ))}
          <div className="flex justify-center gap-2">
            <Button
              disabled={query.data.first || query.isFetching}
              onClick={() => setPage((current) => Math.max(current - 1, 0))}
              type="button"
              variant="outline"
            >
              Trước
            </Button>
            <Button
              disabled={query.data.last || query.isFetching}
              onClick={() => setPage((current) => current + 1)}
              type="button"
              variant="outline"
            >
              Sau
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

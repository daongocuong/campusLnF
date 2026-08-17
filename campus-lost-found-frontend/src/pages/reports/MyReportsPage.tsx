import { FileWarning, RefreshCw } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { SkeletonCard } from "@/components/feedback/SkeletonCard";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { ReportCard } from "@/features/reports/components/ReportCard";
import { useMyReports } from "@/features/reports/hooks/useMyReports";
import { getApiErrorMessage } from "@/utils/apiError";

function parseReportId(value: string | null) {
  if (!value || !/^\d+$/.test(value)) {
    return undefined;
  }

  return Number(value);
}

export function MyReportsPage() {
  const [searchParams] = useSearchParams();
  const highlightedReportId = parseReportId(searchParams.get("reportId"));
  const reportsQuery = useMyReports();
  const reports = reportsQuery.data?.pages.flatMap((page) => page.content) ?? [];
  const highlightLoaded = reports.some((report) => report.id === highlightedReportId);

  return (
    <PageContainer>
      <PageHeader
        description="Theo dõi các báo cáo bạn đã gửi cho bài đăng đáng nghi."
        title="Báo cáo của tôi"
      />

      {highlightedReportId && !highlightLoaded && reports.length > 0 ? (
        <div className="rounded-lg border bg-card p-4 text-sm text-muted-foreground shadow-card">
          Báo cáo #{highlightedReportId} chưa nằm trong trang đang tải. Nếu cần,
          hãy tải thêm danh sách bên dưới.
        </div>
      ) : null}

      {reportsQuery.isPending ? (
        <section aria-label="Đang tải báo cáo của tôi" className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </section>
      ) : null}

      {reportsQuery.isError ? (
        <ErrorState
          action={
            <Button
              onClick={() => void reportsQuery.refetch()}
              type="button"
              variant="outline"
            >
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Thử lại
            </Button>
          }
          message={getApiErrorMessage(reportsQuery.error)}
          title="Không thể tải báo cáo của bạn"
        />
      ) : null}

      {!reportsQuery.isPending && !reportsQuery.isError && reports.length === 0 ? (
        <EmptyState
          description="Nếu gặp bài đăng spam, lừa đảo hoặc chứa nội dung không phù hợp, bạn có thể dùng chức năng Báo cáo trên bài đăng đó."
          icon={FileWarning}
          title="Bạn chưa gửi báo cáo nào"
        />
      ) : null}

      {reports.length > 0 ? (
        <section aria-label="Danh sách báo cáo của tôi" className="space-y-4">
          {reports.map((report) => (
            <ReportCard
              highlighted={report.id === highlightedReportId}
              key={report.id}
              report={report}
            />
          ))}
        </section>
      ) : null}

      {reports.length > 0 ? (
        <div className="flex justify-center">
          {reportsQuery.hasNextPage ? (
            <Button
              disabled={reportsQuery.isFetchingNextPage}
              onClick={() => void reportsQuery.fetchNextPage()}
              type="button"
              variant="outline"
            >
              {reportsQuery.isFetchingNextPage ? (
                <RefreshCw aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : null}
              Tải thêm
            </Button>
          ) : (
            <p className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-muted-foreground">
              Đã hiển thị tất cả báo cáo của bạn
            </p>
          )}
        </div>
      ) : null}
    </PageContainer>
  );
}

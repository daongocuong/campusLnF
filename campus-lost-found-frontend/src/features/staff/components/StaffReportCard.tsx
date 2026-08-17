import { ExternalLink, FileWarning, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { PostTypeBadge } from "@/features/items/components/PostTypeBadge";
import { ReportStatusBadge } from "@/features/reports/components/ReportStatusBadge";
import type { ReportResponse } from "@/features/reports/types/report.types";
import { getReportReasonLabel } from "@/features/reports/utils/reportLabels";
import { StaffReportActions } from "@/features/staff/components/StaffReportActions";
import { formatDateTime } from "@/utils/format";

interface StaffReportCardProps {
  report: ReportResponse;
}

export function StaffReportCard({ report }: StaffReportCardProps) {
  const itemTitle = report.itemTitle ?? report.item?.title ?? "Bài đăng";

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <ReportStatusBadge status={report.status} />
          {report.item?.postType ? (
            <PostTypeBadge type={report.item.postType} />
          ) : null}
          <span className="text-xs font-semibold text-muted-foreground">
            #{report.id}
          </span>
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold leading-6">{itemTitle}</h2>
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <FileWarning aria-hidden="true" className="h-4 w-4" />
            {getReportReasonLabel(report.reason)}
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex gap-2">
            <UserRound aria-hidden="true" className="mt-0.5 h-4 w-4 text-primary" />
            <div>
              <dt className="font-medium text-foreground">Người báo cáo</dt>
              <dd className="text-muted-foreground">
                {report.reporter?.fullName ?? "Người dùng Campus"}
              </dd>
            </div>
          </div>
          <div>
            <dt className="font-medium text-foreground">Ngày gửi</dt>
            <dd className="text-muted-foreground">
              {formatDateTime(report.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-foreground">Cập nhật</dt>
            <dd className="text-muted-foreground">
              {formatDateTime(report.updatedAt)}
            </dd>
          </div>
          {report.reviewedAt ? (
            <div>
              <dt className="font-medium text-foreground">Đã xem xét</dt>
              <dd className="text-muted-foreground">
                {formatDateTime(report.reviewedAt)}
              </dd>
            </div>
          ) : null}
        </dl>

        {report.description ? (
          <div className="rounded-md border bg-secondary/50 p-3">
            <dt className="text-sm font-semibold text-foreground">
              Mô tả của người báo cáo
            </dt>
            <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
              {report.description}
            </dd>
          </div>
        ) : null}

        {report.resolutionNote ? (
          <div className="rounded-md border bg-card p-3">
            <dt className="text-sm font-semibold text-foreground">
              Ghi chú xử lý
            </dt>
            <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
              {report.resolutionNote}
            </dd>
          </div>
        ) : null}

        <StaffReportActions report={report} />
      </CardContent>

      {report.itemId ? (
        <CardFooter className="border-t bg-card p-2">
          <Button asChild size="sm" variant="ghost">
            <Link to={`/items/${report.itemId}`}>
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
              Xem bài đăng
            </Link>
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}

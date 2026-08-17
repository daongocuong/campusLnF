import { ExternalLink, FileWarning } from "lucide-react";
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
import { cn } from "@/utils/cn";
import { formatDateTime } from "@/utils/format";

interface ReportCardProps {
  highlighted?: boolean;
  report: ReportResponse;
}

export function ReportCard({ highlighted = false, report }: ReportCardProps) {
  const itemTitle = report.itemTitle ?? report.item?.title ?? "Bài đăng";

  return (
    <Card
      className={cn(
        "overflow-hidden",
        highlighted && "ring-2 ring-primary ring-offset-2 ring-offset-background",
      )}
    >
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <ReportStatusBadge status={report.status} />
          {report.item?.postType ? <PostTypeBadge type={report.item.postType} /> : null}
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold leading-6 text-foreground">
            {itemTitle}
          </h2>
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <FileWarning aria-hidden="true" className="h-4 w-4" />
            {getReportReasonLabel(report.reason)}
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {report.description ? (
          <div className="rounded-md border bg-secondary/50 p-3">
            <dt className="text-sm font-semibold text-foreground">
              Mô tả của bạn
            </dt>
            <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
              {report.description}
            </dd>
          </div>
        ) : null}

        {report.resolutionNote || report.reviewedAt ? (
          <div className="rounded-md border bg-card p-3">
            <dt className="text-sm font-semibold text-foreground">
              Kết quả xử lý
            </dt>
            {report.resolutionNote ? (
              <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
                {report.resolutionNote}
              </dd>
            ) : null}
            {report.reviewedAt ? (
              <dd className="mt-1 text-xs text-muted-foreground">
                Cập nhật {formatDateTime(report.reviewedAt)}
              </dd>
            ) : null}
          </div>
        ) : null}

        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-medium text-foreground">Ngày gửi</dt>
            <dd className="text-muted-foreground">
              {formatDateTime(report.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-foreground">Cập nhật gần nhất</dt>
            <dd className="text-muted-foreground">
              {formatDateTime(report.updatedAt)}
            </dd>
          </div>
        </dl>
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

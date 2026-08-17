import { CircleCheck, Clock3, SearchCheck, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ReportStatus } from "@/features/reports/types/report.types";
import { reportStatusLabels } from "@/features/reports/utils/reportLabels";

const statusIcons = {
  OPEN: Clock3,
  IN_REVIEW: SearchCheck,
  RESOLVED: CircleCheck,
  REJECTED: XCircle,
} satisfies Record<ReportStatus, typeof Clock3>;

const statusVariants = {
  OPEN: "secondary",
  IN_REVIEW: "outline",
  RESOLVED: "active",
  REJECTED: "closed",
} as const satisfies Record<ReportStatus, Parameters<typeof Badge>[0]["variant"]>;

interface ReportStatusBadgeProps {
  status: ReportStatus;
}

export function ReportStatusBadge({ status }: ReportStatusBadgeProps) {
  const Icon = statusIcons[status];

  return (
    <Badge variant={statusVariants[status]}>
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
      {reportStatusLabels[status]}
    </Badge>
  );
}

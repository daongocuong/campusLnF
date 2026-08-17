import { CheckCircle2, Loader2, SearchCheck, XCircle } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ReportResponse } from "@/features/reports/types/report.types";
import {
  useDismissStaffReport,
  useResolveStaffReport,
  useReviewStaffReport,
} from "@/features/staff/hooks/useStaffReports";
import { getApiErrorMessage } from "@/utils/apiError";

interface StaffReportActionsProps {
  report: ReportResponse;
}

type PendingAction = "review" | "resolve" | "dismiss";

const actionCopy: Record<
  PendingAction,
  { title: string; description: string; confirmLabel: string; destructive?: boolean }
> = {
  review: {
    title: "Chuyển sang đang xem xét?",
    description: "Báo cáo sẽ được đánh dấu là đang được nhân viên xử lý.",
    confirmLabel: "Đang xem xét",
  },
  resolve: {
    title: "Đánh dấu đã xử lý?",
    description: "Báo cáo sẽ chuyển sang trạng thái đã xử lý.",
    confirmLabel: "Đã xử lý",
  },
  dismiss: {
    title: "Từ chối báo cáo?",
    description: "Báo cáo sẽ được đóng với trạng thái không chấp nhận.",
    confirmLabel: "Từ chối",
    destructive: true,
  },
};

export function StaffReportActions({ report }: StaffReportActionsProps) {
  const reviewMutation = useReviewStaffReport();
  const resolveMutation = useResolveStaffReport();
  const dismissMutation = useDismissStaffReport();
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [resolutionNote, setResolutionNote] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const isPending =
    reviewMutation.isPending ||
    resolveMutation.isPending ||
    dismissMutation.isPending;

  function openDialog(action: PendingAction) {
    setErrorMessage("");
    setResolutionNote("");
    setPendingAction(action);
  }

  async function confirmAction() {
    if (!pendingAction) {
      return;
    }

    setErrorMessage("");
    try {
      if (pendingAction === "review") {
        await reviewMutation.mutateAsync({
          id: report.id,
          request: {
            status: "IN_REVIEW",
            resolutionNote: resolutionNote.trim() || null,
          },
        });
      } else if (pendingAction === "resolve") {
        await resolveMutation.mutateAsync(report.id);
      } else {
        await dismissMutation.mutateAsync(report.id);
      }
      setPendingAction(null);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  const copy = pendingAction ? actionCopy[pendingAction] : null;

  return (
    <div className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-3">
        <Button
          disabled={isPending || report.status === "IN_REVIEW"}
          onClick={() => openDialog("review")}
          size="sm"
          type="button"
          variant="outline"
        >
          {reviewMutation.isPending ? (
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <SearchCheck aria-hidden="true" className="h-4 w-4" />
          )}
          Đang xem xét
        </Button>
        <Button
          disabled={isPending || report.status === "RESOLVED"}
          onClick={() => openDialog("resolve")}
          size="sm"
          type="button"
          variant="outline"
        >
          {resolveMutation.isPending ? (
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
          )}
          Đã xử lý
        </Button>
        <Button
          disabled={isPending || report.status === "REJECTED"}
          onClick={() => openDialog("dismiss")}
          size="sm"
          type="button"
          variant="outline"
        >
          {dismissMutation.isPending ? (
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <XCircle aria-hidden="true" className="h-4 w-4" />
          )}
          Từ chối
        </Button>
      </div>
      {errorMessage ? (
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}

      {copy ? (
        <ConfirmDialog
          confirmLabel={copy.confirmLabel}
          description={copy.description}
          destructive={copy.destructive}
          isConfirming={isPending}
          onCancel={() => setPendingAction(null)}
          onConfirm={() => void confirmAction()}
          open={Boolean(pendingAction)}
          title={copy.title}
        >
          {pendingAction === "review" ? (
            <div className="space-y-2">
              <label className="text-sm font-semibold" htmlFor={`report-note-${report.id}`}>
                Ghi chú xử lý
              </label>
              <Textarea
                id={`report-note-${report.id}`}
                maxLength={5000}
                onChange={(event) => setResolutionNote(event.target.value)}
                placeholder="Không bắt buộc."
                value={resolutionNote}
              />
            </div>
          ) : null}
        </ConfirmDialog>
      ) : null}
    </div>
  );
}

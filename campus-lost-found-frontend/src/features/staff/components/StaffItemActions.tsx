import {
  CheckCircle2,
  EyeOff,
  Loader2,
  PackageSearch,
  Trash2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ItemResponse } from "@/features/items/types/item.types";
import {
  useApproveStaffItem,
  useDeleteStaffItem,
  useHideStaffItem,
  useRejectStaffItem,
} from "@/features/staff/hooks/useStaffItems";
import type { ModerationScope } from "@/features/staff/types/staff.types";
import { getApiErrorMessage } from "@/utils/apiError";

interface StaffItemActionsProps {
  item: ItemResponse;
  scope?: ModerationScope;
}

type PendingAction = "approve" | "reject" | "hide" | "delete";

const actionCopy: Record<
  PendingAction,
  { title: string; description: string; confirmLabel: string; destructive?: boolean }
> = {
  approve: {
    title: "Duyệt bài đăng?",
    description: "Bài đăng sẽ được hiển thị công khai nếu đang đủ điều kiện.",
    confirmLabel: "Duyệt bài",
  },
  reject: {
    title: "Từ chối bài đăng?",
    description: "Nhập lý do để người đăng hiểu vì sao bài bị từ chối hoặc ẩn.",
    confirmLabel: "Từ chối",
    destructive: true,
  },
  hide: {
    title: "Ẩn bài đăng?",
    description: "Bài đăng sẽ bị ẩn khỏi khu vực công khai.",
    confirmLabel: "Ẩn bài",
    destructive: true,
  },
  delete: {
    title: "Xóa bài đăng?",
    description: "Bài đăng sẽ bị xóa theo quyền kiểm duyệt hiện có.",
    confirmLabel: "Xóa bài",
    destructive: true,
  },
};

export function StaffItemActions({ item, scope = "staff" }: StaffItemActionsProps) {
  const approveMutation = useApproveStaffItem(scope);
  const rejectMutation = useRejectStaffItem(scope);
  const hideMutation = useHideStaffItem(scope);
  const deleteMutation = useDeleteStaffItem(scope);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [reason, setReason] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [dialogError, setDialogError] = useState("");
  const isDeleted = item.status === "DELETED";
  const isPending =
    approveMutation.isPending ||
    rejectMutation.isPending ||
    hideMutation.isPending ||
    deleteMutation.isPending;

  function openDialog(action: PendingAction) {
    setErrorMessage("");
    setDialogError("");
    setReason("");
    setPendingAction(action);
  }

  async function confirmAction() {
    if (!pendingAction) {
      return;
    }

    if (pendingAction === "reject" && !reason.trim()) {
      setDialogError("Vui lòng nhập lý do từ chối.");
      return;
    }

    setErrorMessage("");
    setDialogError("");
    try {
      if (pendingAction === "approve") {
        await approveMutation.mutateAsync(item.id);
      } else if (pendingAction === "reject") {
        await rejectMutation.mutateAsync({
          id: item.id,
          request: { reason: reason.trim() },
        });
      } else if (pendingAction === "hide") {
        await hideMutation.mutateAsync(item.id);
      } else {
        await deleteMutation.mutateAsync(item.id);
      }
      setPendingAction(null);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  const copy = pendingAction ? actionCopy[pendingAction] : null;

  return (
    <div className="w-full space-y-2">
      <div className="grid gap-2 sm:grid-cols-5">
        <Button asChild size="sm" variant="ghost">
          <Link to={`/items/${item.id}`}>
            <PackageSearch aria-hidden="true" className="h-4 w-4" />
            Chi tiết
          </Link>
        </Button>
        <Button
          disabled={isPending || isDeleted || item.moderationStatus === "VISIBLE"}
          onClick={() => openDialog("approve")}
          size="sm"
          type="button"
          variant="ghost"
        >
          {approveMutation.isPending ? (
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
          )}
          Duyệt
        </Button>
        <Button
          disabled={isPending || isDeleted || item.moderationStatus === "HIDDEN"}
          onClick={() => openDialog("reject")}
          size="sm"
          type="button"
          variant="ghost"
        >
          {rejectMutation.isPending ? (
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <XCircle aria-hidden="true" className="h-4 w-4" />
          )}
          Từ chối
        </Button>
        <Button
          disabled={isPending || isDeleted || item.moderationStatus === "HIDDEN"}
          onClick={() => openDialog("hide")}
          size="sm"
          type="button"
          variant="ghost"
        >
          {hideMutation.isPending ? (
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <EyeOff aria-hidden="true" className="h-4 w-4" />
          )}
          Ẩn
        </Button>
        <Button
          disabled={isPending || isDeleted}
          onClick={() => openDialog("delete")}
          size="sm"
          type="button"
          variant="destructive"
        >
          {deleteMutation.isPending ? (
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 aria-hidden="true" className="h-4 w-4" />
          )}
          Xóa
        </Button>
      </div>
      {item.rejectionReason ? (
        <p className="rounded-lg bg-secondary px-3 py-2 text-sm text-muted-foreground">
          Lý do gần nhất: {item.rejectionReason}
        </p>
      ) : null}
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
          {pendingAction === "reject" ? (
            <div className="space-y-2">
              <label className="text-sm font-semibold" htmlFor={`reject-${item.id}`}>
                Lý do từ chối
              </label>
              <Textarea
                id={`reject-${item.id}`}
                maxLength={5000}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Ví dụ: Nội dung thiếu thông tin xác minh hoặc có thông tin riêng tư."
                value={reason}
              />
              {dialogError ? (
                <p className="text-sm text-destructive" role="alert">
                  {dialogError}
                </p>
              ) : null}
            </div>
          ) : null}
        </ConfirmDialog>
      ) : null}
    </div>
  );
}

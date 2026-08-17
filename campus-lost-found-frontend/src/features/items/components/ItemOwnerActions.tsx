import { CheckCircle2, Eye, Lock, Pencil } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useCloseItem, useResolveItem } from "@/features/items/hooks/useItemMutations";
import type { ItemResponse } from "@/features/items/types/item.types";
import { getApiErrorMessage } from "@/utils/apiError";

interface ItemOwnerActionsProps {
  item: ItemResponse;
}

type PendingAction = "resolve" | "close";

export function ItemOwnerActions({ item }: ItemOwnerActionsProps) {
  const resolveMutation = useResolveItem();
  const closeMutation = useCloseItem();
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const canTransition = item.status === "ACTIVE";
  const canEdit = item.status === "ACTIVE" && item.moderationStatus !== "HIDDEN";
  const isProcessing = resolveMutation.isPending || closeMutation.isPending;

  async function confirmAction() {
    if (!pendingAction) {
      return;
    }

    setErrorMessage("");
    try {
      if (pendingAction === "resolve") {
        await resolveMutation.mutateAsync(item.id);
      } else {
        await closeMutation.mutateAsync(item.id);
      }
      setPendingAction(null);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  const dialogTitle =
    pendingAction === "resolve" ? "Đánh dấu đã giải quyết?" : "Đóng bài đăng?";
  const dialogDescription =
    pendingAction === "resolve"
      ? "Sau khi xác nhận, bài sẽ không còn hoạt động và không thể chỉnh sửa."
      : "Bài sẽ không còn xuất hiện trong kết quả đang hoạt động.";

  return (
    <div className="w-full space-y-2">
      <div className="grid w-full gap-2 sm:grid-cols-4">
        <Button asChild size="sm" variant="ghost">
          <Link to={`/items/${item.id}`}>
            <Eye aria-hidden="true" className="h-4 w-4" />
            Xem
          </Link>
        </Button>
        {canEdit ? (
          <Button asChild size="sm" variant="ghost">
            <Link to={`/items/${item.id}/edit`}>
              <Pencil aria-hidden="true" className="h-4 w-4" />
              Chỉnh sửa
            </Link>
          </Button>
        ) : null}
        {canTransition ? (
          <>
            <Button
              disabled={isProcessing}
              onClick={() => setPendingAction("resolve")}
              size="sm"
              type="button"
              variant="ghost"
            >
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              {resolveMutation.isPending ? "Đang xử lý..." : "Đã giải quyết"}
            </Button>
            <Button
              disabled={isProcessing}
              onClick={() => setPendingAction("close")}
              size="sm"
              type="button"
              variant="ghost"
            >
              <Lock aria-hidden="true" className="h-4 w-4" />
              {closeMutation.isPending ? "Đang xử lý..." : "Đóng bài"}
            </Button>
          </>
        ) : null}
      </div>

      {errorMessage ? (
        <p className="px-2 text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <ConfirmDialog
        confirmLabel={pendingAction === "resolve" ? "Đã giải quyết" : "Đóng bài"}
        description={dialogDescription}
        isConfirming={isProcessing}
        onCancel={() => setPendingAction(null)}
        onConfirm={() => void confirmAction()}
        open={Boolean(pendingAction)}
        title={dialogTitle}
      />
    </div>
  );
}

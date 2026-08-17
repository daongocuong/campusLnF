import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { SkeletonCard } from "@/components/feedback/SkeletonCard";
import { Button } from "@/components/ui/button";
import {
  ITEM_STATUS_LABELS,
  MODERATION_STATUS_LABELS,
} from "@/constants/displayLabels";
import { ItemPostCard } from "@/features/items/components/ItemPostCard";
import type {
  ItemStatus,
  ModerationStatus,
} from "@/features/items/types/item.types";
import { StaffItemActions } from "@/features/staff/components/StaffItemActions";
import { useStaffItems } from "@/features/staff/hooks/useStaffItems";
import type { ModerationScope } from "@/features/staff/types/staff.types";
import { getApiErrorMessage } from "@/utils/apiError";

const pageSize = 10;
const moderationStatuses: Array<ModerationStatus | "ALL"> = [
  "ALL",
  "PENDING",
  "VISIBLE",
  "HIDDEN",
];
const itemStatuses: Array<ItemStatus | "ALL"> = [
  "ALL",
  "ACTIVE",
  "RESOLVED",
  "EXPIRED",
  "CLOSED",
  "DELETED",
];

function getModerationFilterLabel(value: ModerationStatus | "ALL") {
  return value === "ALL" ? "Tất cả" : MODERATION_STATUS_LABELS[value];
}

function getItemStatusFilterLabel(value: ItemStatus | "ALL") {
  return value === "ALL" ? "Tất cả" : ITEM_STATUS_LABELS[value];
}

interface StaffModerationPageProps {
  scope?: ModerationScope;
}

export function StaffModerationPage({ scope = "staff" }: StaffModerationPageProps) {
  const [moderationStatus, setModerationStatus] = useState<
    ModerationStatus | "ALL"
  >("ALL");
  const [status, setStatus] = useState<ItemStatus | "ALL">("ALL");
  const [page, setPage] = useState(0);

  const query = useStaffItems(
    {
      moderationStatus:
        moderationStatus === "ALL" ? undefined : moderationStatus,
      page,
      size: pageSize,
      status: status === "ALL" ? undefined : status,
    },
    scope,
  );

  function resetPage() {
    setPage(0);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <section className="rounded-lg border bg-card p-4 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Hàng đợi kiểm duyệt</h2>
            <p className="text-sm text-muted-foreground">
              Xem lại bài đăng và dùng các thao tác duyệt, từ chối hoặc ẩn
              hiện có.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              Kiểm duyệt
              <select
                className="h-10 rounded-md border bg-card px-3 text-sm"
                onChange={(event) => {
                  setModerationStatus(
                    event.target.value as ModerationStatus | "ALL",
                  );
                  resetPage();
                }}
                value={moderationStatus}
              >
                {moderationStatuses.map((option) => (
                  <option key={option} value={option}>
                    {getModerationFilterLabel(option)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm font-medium">
              Trạng thái
              <select
                className="h-10 rounded-md border bg-card px-3 text-sm"
                onChange={(event) => {
                  setStatus(event.target.value as ItemStatus | "ALL");
                  resetPage();
                }}
                value={status}
              >
                {itemStatuses.map((option) => (
                  <option key={option} value={option}>
                    {getItemStatusFilterLabel(option)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>

      {query.isLoading ? (
        <section aria-label="Đang tải bài kiểm duyệt" className="space-y-4">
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
          description="Không có bài nào khớp với bộ lọc nhân viên đã chọn."
          title="Không có bài kiểm duyệt"
        />
      ) : null}

      {query.data?.content.length ? (
        <section aria-label="Bài kiểm duyệt" className="space-y-4">
          <p className="text-sm font-medium text-muted-foreground">
            {query.data.totalElements} bài - trang {query.data.page + 1} /{" "}
            {Math.max(query.data.totalPages, 1)}
          </p>
          {query.data.content.map((item) => (
            <ItemPostCard
              actions={<StaffItemActions item={item} scope={scope} />}
              item={item}
              key={item.id}
            />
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

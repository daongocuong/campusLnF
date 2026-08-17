import { ClipboardList, RefreshCw, SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { SkeletonCard } from "@/components/feedback/SkeletonCard";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import {
  ITEM_STATUS_LABELS,
  POST_TYPE_LABELS,
} from "@/constants/displayLabels";
import { ItemOwnerActions } from "@/features/items/components/ItemOwnerActions";
import { ItemPostCard } from "@/features/items/components/ItemPostCard";
import { useMyItems } from "@/features/items/hooks/useMyItems";
import type {
  ItemStatus,
  PostType,
} from "@/features/items/types/item.types";
import { getApiErrorMessage } from "@/utils/apiError";

type PostTypeFilter = "ALL" | PostType;
type StatusFilter = "ALL" | ItemStatus;

const postTypeFilters: Array<{ label: string; value: PostTypeFilter }> = [
  { label: "Tất cả", value: "ALL" },
  { label: POST_TYPE_LABELS.LOST, value: "LOST" },
  { label: POST_TYPE_LABELS.FOUND, value: "FOUND" },
];

const statusFilters: Array<{ label: string; value: StatusFilter }> = [
  { label: "Tất cả", value: "ALL" },
  { label: ITEM_STATUS_LABELS.ACTIVE, value: "ACTIVE" },
  { label: ITEM_STATUS_LABELS.RESOLVED, value: "RESOLVED" },
  { label: ITEM_STATUS_LABELS.CLOSED, value: "CLOSED" },
  { label: ITEM_STATUS_LABELS.DELETED, value: "DELETED" },
];

export function MyPostsPage() {
  const [postType, setPostType] = useState<PostTypeFilter>("ALL");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const params = useMemo(
    () => ({
      postType: postType === "ALL" ? undefined : postType,
      status: status === "ALL" ? undefined : status,
    }),
    [postType, status],
  );
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isError,
    isFetchingNextPage,
    isPending,
    refetch,
  } = useMyItems(params);

  const items = data?.pages.flatMap((page) => page.content) ?? [];

  return (
    <PageContainer>
      <PageHeader
        description="Quản lý bài đăng bạn đã tạo, cập nhật và đóng trạng thái khi cần."
        title="Bài đăng của tôi"
      />

      <section
        aria-label="Bộ lọc bài đăng của tôi"
        className="space-y-3 rounded-lg border bg-card p-4 shadow-card"
      >
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Loại bài</p>
          <div className="flex flex-wrap gap-2">
            {postTypeFilters.map((filter) => (
              <Button
                key={filter.value}
                onClick={() => setPostType(filter.value)}
                size="sm"
                type="button"
                variant={postType === filter.value ? "default" : "outline"}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Trạng thái</p>
          <div className="flex flex-wrap gap-2">
            {statusFilters.map((filter) => (
              <Button
                key={filter.value}
                onClick={() => setStatus(filter.value)}
                size="sm"
                type="button"
                variant={status === filter.value ? "default" : "outline"}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {isPending ? (
        <section aria-label="Đang tải bài đăng của tôi" className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </section>
      ) : null}

      {isError ? (
        <ErrorState
          action={
            <Button onClick={() => void refetch()} type="button" variant="outline">
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Thử lại
            </Button>
          }
          message={getApiErrorMessage(error)}
          title="Không thể tải bài đăng của bạn"
        />
      ) : null}

      {!isPending && !isError && items.length === 0 ? (
        <EmptyState
          action={
            <Button asChild>
              <Link to="/items/new">
                <SearchX aria-hidden="true" className="h-4 w-4" />
                Tạo bài đăng
              </Link>
            </Button>
          }
          description="Chưa có bài đăng nào phù hợp với bộ lọc hiện tại."
          icon={ClipboardList}
          title="Không có bài đăng"
        />
      ) : null}

      {items.length > 0 ? (
        <section aria-label="Danh sách bài đăng của tôi" className="space-y-4">
          {items.map((item) => (
            <ItemPostCard
              actions={<ItemOwnerActions item={item} />}
              item={item}
              key={item.id}
            />
          ))}
        </section>
      ) : null}

      {items.length > 0 ? (
        <div className="flex justify-center">
          {hasNextPage ? (
            <Button
              disabled={isFetchingNextPage}
              onClick={() => void fetchNextPage()}
              type="button"
              variant="outline"
            >
              {isFetchingNextPage ? (
                <RefreshCw aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : null}
              Tải thêm
            </Button>
          ) : (
            <p className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-muted-foreground">
              Đã hiển thị tất cả bài đăng của bạn
            </p>
          )}
        </div>
      ) : null}
    </PageContainer>
  );
}

import { PlusSquare, RefreshCw, Search, Sparkles } from "lucide-react";
import { useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ApiClientError } from "@/api/axiosClient";
import { Pagination } from "@/components/common/Pagination";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { POST_TYPE_LABELS } from "@/constants/displayLabels";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ItemPostCard } from "@/features/items/components/ItemPostCard";
import { PostTypeBadge } from "@/features/items/components/PostTypeBadge";
import { MatchCard } from "@/features/matching/components/MatchCard";
import { MatchCardSkeleton } from "@/features/matching/components/MatchCardSkeleton";
import { useItemMatches } from "@/features/matching/hooks/useItemMatches";
import { useMatchSourceItems } from "@/features/matching/hooks/useMatchSourceItems";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDateTime } from "@/utils/format";

const pageSize = 10;

function parsePositiveNumber(value: string | null) {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function parsePage(value: string | null) {
  if (!value) {
    return 0;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : 0;
}

export function MatchesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedItemId = parsePositiveNumber(searchParams.get("itemId"));
  const page = parsePage(searchParams.get("page"));
  const {
    data: sourceItems,
    error: sourceError,
    isError: sourceIsError,
    isPending: sourceIsPending,
    refetch: refetchSources,
  } = useMatchSourceItems();
  const selectedItem = useMemo(
    () => sourceItems?.find((item) => item.id === selectedItemId),
    [selectedItemId, sourceItems],
  );
  const {
    data: matches,
    error: matchesError,
    isError: matchesIsError,
    isPending: matchesIsPending,
    refetch: refetchMatches,
  } = useItemMatches(selectedItemId, page, pageSize);

  useEffect(() => {
    if (!selectedItemId && sourceItems && sourceItems.length > 0) {
      setSearchParams({ itemId: String(sourceItems[0].id) }, { replace: true });
    }
  }, [selectedItemId, setSearchParams, sourceItems]);

  function updateSelectedItem(itemId: string) {
    if (!itemId) {
      setSearchParams({});
      return;
    }

    setSearchParams({ itemId });
  }

  function goToPage(nextPage: number) {
    if (!selectedItemId) {
      return;
    }

    const nextParams = new URLSearchParams();
    nextParams.set("itemId", String(selectedItemId));
    if (nextPage > 0) {
      nextParams.set("page", String(nextPage));
    }
    setSearchParams(nextParams);
  }

  const matchItems = matches?.content ?? [];

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        description="Chọn một bài đang hoạt động của bạn để xem các bài đối diện có điểm phù hợp cao."
        title="Gợi ý phù hợp"
      />

      <Card>
        <CardHeader>
          <CardTitle>Bài đăng của bạn</CardTitle>
          <CardDescription>
            Hệ thống gợi ý chỉ xét các bài đối diện, đang hoạt động và đang hiển thị.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {sourceIsPending ? (
            <div className="rounded-md border bg-secondary p-3 text-sm text-muted-foreground">
              Đang tải bài đăng của bạn...
            </div>
          ) : null}

          {sourceIsError ? (
            <ErrorState
              action={
                <Button
                  onClick={() => void refetchSources()}
                  type="button"
                  variant="outline"
                >
                  <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  Thử lại
                </Button>
              }
              message={getApiErrorMessage(sourceError)}
              title="Không thể tải bài đăng của bạn"
            />
          ) : null}

          {!sourceIsPending && !sourceIsError && sourceItems?.length === 0 ? (
            <EmptyState
              action={
                <Button asChild>
                  <Link to="/items/new">
                    <PlusSquare aria-hidden="true" className="h-4 w-4" />
                    Đăng bài
                  </Link>
                </Button>
              }
              description="Đăng bài đồ bị mất hoặc đồ nhặt được đang hoạt động để nhận gợi ý phù hợp."
              icon={Sparkles}
              title="Bạn chưa có bài đang hoạt động khả dụng"
            />
          ) : null}

          {sourceItems && sourceItems.length > 0 ? (
            <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground" htmlFor="match-source">
                  Chọn bài đăng
                </label>
                <select
                  className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  id="match-source"
                  onChange={(event) => updateSelectedItem(event.target.value)}
                  value={selectedItemId ? String(selectedItemId) : ""}
                >
                  {sourceItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} - {POST_TYPE_LABELS[item.postType]} - {formatDateTime(item.eventTime)}
                    </option>
                  ))}
                </select>
              </div>

              {selectedItem ? (
                <div className="flex flex-wrap items-center gap-2 rounded-md border bg-secondary/50 px-3 py-2">
                  <PostTypeBadge type={selectedItem.postType} />
                  <span className="text-sm font-medium text-foreground">
                    {selectedItem.title}
                  </span>
                </div>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {selectedItem ? (
        <section className="space-y-3">
          <div>
            <h2 className="text-base font-semibold">Bài đăng nguồn</h2>
            <p className="text-sm text-muted-foreground">
              Chỉ chủ sở hữu bài đăng mới xem được danh sách gợi ý phù hợp.
            </p>
          </div>
          <ItemPostCard item={selectedItem} />
        </section>
      ) : null}

      {selectedItemId ? (
        <>
          {matchesIsPending ? (
            <section aria-label="Đang tải gợi ý phù hợp" className="space-y-4">
              <MatchCardSkeleton />
              <MatchCardSkeleton />
            </section>
          ) : null}

          {matchesIsError ? (
            <ErrorState
              action={
                <Button
                  onClick={() => void refetchMatches()}
                  type="button"
                  variant="outline"
                >
                  <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  Thử lại
                </Button>
              }
              message={
                matchesError instanceof ApiClientError && matchesError.status === 403
                  ? "Bạn chỉ có thể xem kết quả phù hợp của bài đăng do chính bạn tạo."
                  : getApiErrorMessage(matchesError)
              }
              title={
                matchesError instanceof ApiClientError && matchesError.status === 403
                  ? "Không có quyền xem gợi ý"
                  : "Không thể tải gợi ý phù hợp"
              }
            />
          ) : null}

          {!matchesIsPending && !matchesIsError ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-foreground">
                {matches?.totalElements ?? 0} kết quả phù hợp
              </p>
              {matches && matches.totalPages > 0 ? (
                <p className="text-sm text-muted-foreground">
                  Trang {matches.page + 1} / {matches.totalPages}
                </p>
              ) : null}
            </div>
          ) : null}

          {!matchesIsPending && !matchesIsError && matchItems.length === 0 ? (
            <EmptyState
              action={
                <Button asChild variant="outline">
                  <Link to="/search">
                    <Search aria-hidden="true" className="h-4 w-4" />
                    Tìm kiếm thủ công
                  </Link>
                </Button>
              }
              description="Hệ thống sẽ có thêm kết quả khi có bài đăng mới phù hợp hơn."
              icon={Sparkles}
              title="Chưa tìm thấy kết quả phù hợp"
            />
          ) : null}

          {matchItems.length > 0 ? (
            <section
              aria-label="Danh sách gợi ý phù hợp"
              className="grid gap-4 xl:grid-cols-2"
            >
              {matchItems.map((match) => (
                <MatchCard key={match.itemId} match={match} />
              ))}
            </section>
          ) : null}

          <Pagination
            currentPage={page}
            disabled={matchesIsPending}
            onPageChange={goToPage}
            totalPages={matches?.totalPages ?? 0}
          />
        </>
      ) : null}
    </PageContainer>
  );
}

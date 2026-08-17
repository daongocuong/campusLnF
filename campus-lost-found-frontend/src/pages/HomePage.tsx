import { HandHeart, RefreshCw, SearchX, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { SearchBar } from "@/components/common/SearchBar";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { LoadingSkeleton } from "@/components/feedback/LoadingSkeleton";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ItemPostCard } from "@/features/items/components/ItemPostCard";
import { useFeedItems } from "@/features/items/hooks/useFeedItems";
import { getApiErrorMessage } from "@/utils/apiError";

export function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isError,
    isFetchingNextPage,
    isPending,
    refetch,
  } = useFeedItems();

  const items = data?.pages.flatMap((page) => page.content) ?? [];
  const totalItems = data?.pages[0]?.totalElements ?? items.length;

  return (
    <PageContainer className="max-w-3xl">
      <section className="overflow-hidden rounded-xl border bg-card shadow-card">
        <div className="bg-primary-navy px-5 py-5 text-primary-foreground">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-primary-foreground/80">
                Xin chào{user?.fullName ? `, ${user.fullName}` : ""}
              </p>
              <h1 className="mt-2 text-2xl font-bold leading-tight">
                Bạn cần tìm đồ hay vừa nhặt được đồ?
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-primary-foreground/80">
                Đăng bài rõ ràng, tìm kiếm nhanh và trao đổi với đúng người
                trong từng hội thoại gắn với món đồ.
              </p>
            </div>
            <Sparkles aria-hidden="true" className="hidden h-10 w-10 sm:block" />
          </div>
        </div>
        <CardContent className="space-y-4 p-5">
          <SearchBar
            onSearch={(query) =>
              navigate(
                query ? `/search?keyword=${encodeURIComponent(query)}` : "/search",
              )
            }
            placeholder="Tìm thẻ sinh viên, ví, laptop, tai nghe..."
            size="large"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Button asChild className="justify-center" variant="lost">
              <Link to="/items/new?postType=LOST">
                <SearchX aria-hidden="true" className="h-4 w-4" />
                Tôi bị mất đồ
              </Link>
            </Button>
            <Button asChild className="justify-center" variant="found">
              <Link to="/items/new?postType=FOUND">
                <HandHeart aria-hidden="true" className="h-4 w-4" />
                Tôi nhặt được đồ
              </Link>
            </Button>
          </div>
        </CardContent>
      </section>

      {isPending ? (
        <section aria-label="Đang tải bảng tin">
          <LoadingSkeleton count={3} />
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
          title="Không thể tải bài đăng"
        />
      ) : null}

      {!isPending && !isError && items.length === 0 ? (
        <EmptyState
          action={
            <Button asChild>
              <Link to="/items/new">Tạo bài đăng đầu tiên</Link>
            </Button>
          }
          description="Hãy là người đầu tiên đăng thông tin đồ thất lạc hoặc đồ nhặt được."
          title="Chưa có bài đăng nào"
        />
      ) : null}

      {items.length > 0 ? (
        <section aria-label="Bảng tin thất lạc" className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Bài đăng mới</h2>
              <p className="text-sm text-muted-foreground">
                {totalItems} bài đang có trong bảng tin
              </p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to="/search">Lọc bài</Link>
            </Button>
          </div>
          {items.map((item) => (
            <ItemPostCard item={item} key={item.id} />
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
              Tải thêm bài đăng
            </Button>
          ) : (
            <p className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-muted-foreground">
              Đã hiển thị tất cả bài đăng
            </p>
          )}
        </div>
      ) : null}
    </PageContainer>
  );
}

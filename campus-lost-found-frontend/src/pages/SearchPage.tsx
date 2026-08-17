import { Filter, RefreshCw, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Pagination } from "@/components/common/Pagination";
import { SearchBar } from "@/components/common/SearchBar";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { LoadingSkeleton } from "@/components/feedback/LoadingSkeleton";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ITEM_STATUS_LABELS,
  POST_TYPE_LABELS,
} from "@/constants/displayLabels";
import { ItemPostCard } from "@/features/items/components/ItemPostCard";
import { useCategories, useUniversities } from "@/features/items/hooks/useTaxonomy";
import type {
  ItemStatus,
  PostType,
} from "@/features/items/types/item.types";
import { useSearchItems } from "@/features/search/hooks/useSearchItems";
import type { ItemSearchFilters } from "@/features/search/types/search.types";
import {
  buildSearchParams,
  parseSearchFilters,
} from "@/features/search/utils/searchParams";
import { getApiErrorMessage } from "@/utils/apiError";
import { cn } from "@/utils/cn";

type FilterPatch = Partial<Omit<ItemSearchFilters, "page" | "size">> & {
  page?: number;
};

const postTypeFilters: Array<{ label: string; value: "ALL" | PostType }> = [
  { label: "Tất cả", value: "ALL" },
  { label: POST_TYPE_LABELS.LOST, value: "LOST" },
  { label: POST_TYPE_LABELS.FOUND, value: "FOUND" },
];

const statusFilters: Array<{ label: string; value: "ALL" | ItemStatus }> = [
  { label: "Tất cả", value: "ALL" },
  { label: ITEM_STATUS_LABELS.ACTIVE, value: "ACTIVE" },
  { label: ITEM_STATUS_LABELS.RESOLVED, value: "RESOLVED" },
  { label: ITEM_STATUS_LABELS.EXPIRED, value: "EXPIRED" },
  { label: ITEM_STATUS_LABELS.CLOSED, value: "CLOSED" },
];

const sortOptions = [
  { label: "Mới đăng trước", value: "createdAt,desc" },
  { label: "Sự việc gần đây", value: "eventTime,desc" },
  { label: "Sự việc cũ trước", value: "eventTime,asc" },
  { label: "Tiêu đề A-Z", value: "title,asc" },
];

function FilterControls({
  className,
  filters,
  onReset,
  onUpdate,
}: {
  className?: string;
  filters: ItemSearchFilters;
  onReset: () => void;
  onUpdate: (patch: FilterPatch) => void;
}) {
  const { data: categories, isError: categoriesError, isPending: categoriesLoading } =
    useCategories();
  const {
    data: universities,
    isError: universitiesError,
    isPending: universitiesLoading,
  } = useUniversities();

  return (
    <div className={cn("space-y-5", className)}>
      <div className="space-y-2">
        <p className="text-sm font-semibold text-foreground">Loại bài</p>
        <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
          {postTypeFilters.map((filter) => (
            <Button
              className="justify-center"
              key={filter.value}
              onClick={() =>
                onUpdate({
                  postType: filter.value === "ALL" ? undefined : filter.value,
                })
              }
              size="sm"
              type="button"
              variant={
                (filter.value === "ALL" && !filters.postType) ||
                filters.postType === filter.value
                  ? "default"
                  : "outline"
              }
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      <label className="block space-y-2 text-sm font-semibold">
        Danh mục
        <select
          className="h-11 w-full rounded-lg border px-3 text-sm shadow-sm"
          disabled={categoriesLoading || categoriesError}
          onChange={(event) =>
            onUpdate({
              categoryId: event.target.value
                ? Number(event.target.value)
                : undefined,
            })
          }
          value={filters.categoryId ? String(filters.categoryId) : ""}
        >
          <option value="">
            {categoriesLoading ? "Đang tải..." : "Tất cả danh mục"}
          </option>
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {categoriesError ? (
          <span className="block text-xs text-destructive">
            Không thể tải danh mục.
          </span>
        ) : null}
      </label>

      <label className="block space-y-2 text-sm font-semibold">
        Khuôn viên
        <select
          className="h-11 w-full rounded-lg border px-3 text-sm shadow-sm"
          disabled={universitiesLoading || universitiesError}
          onChange={(event) =>
            onUpdate({
              universityId: event.target.value
                ? Number(event.target.value)
                : undefined,
            })
          }
          value={filters.universityId ? String(filters.universityId) : ""}
        >
          <option value="">
            {universitiesLoading ? "Đang tải..." : "Tất cả trường"}
          </option>
          {universities?.map((university) => (
            <option key={university.id} value={university.id}>
              {university.name}
            </option>
          ))}
        </select>
        {universitiesError ? (
          <span className="block text-xs text-destructive">
            Không thể tải danh sách trường.
          </span>
        ) : null}
      </label>

      <label className="block space-y-2 text-sm font-semibold">
        Trạng thái
        <select
          className="h-11 w-full rounded-lg border px-3 text-sm shadow-sm"
          onChange={(event) =>
            onUpdate({
              status: event.target.value
                ? (event.target.value as ItemStatus)
                : undefined,
            })
          }
          value={filters.status ?? ""}
        >
          {statusFilters.map((status) => (
            <option
              key={status.value}
              value={status.value === "ALL" ? "" : status.value}
            >
              {status.label}
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <label className="block space-y-2 text-sm font-semibold">
          Từ ngày
          <input
            className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onChange={(event) =>
              onUpdate({ fromDate: event.target.value || undefined })
            }
            type="date"
            value={filters.fromDate ?? ""}
          />
        </label>

        <label className="block space-y-2 text-sm font-semibold">
          Đến ngày
          <input
            className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onChange={(event) =>
              onUpdate({ toDate: event.target.value || undefined })
            }
            type="date"
            value={filters.toDate ?? ""}
          />
        </label>
      </div>

      <label className="block space-y-2 text-sm font-semibold">
        Sắp xếp
        <select
          className="h-11 w-full rounded-lg border px-3 text-sm shadow-sm"
          onChange={(event) => onUpdate({ sort: event.target.value })}
          value={filters.sort ?? "createdAt,desc"}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <Button className="w-full" onClick={onReset} type="button" variant="outline">
        <RotateCcw aria-hidden="true" className="h-4 w-4" />
        Xóa bộ lọc
      </Button>
    </div>
  );
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filters = useMemo(
    () => parseSearchFilters(searchParams),
    [searchParams],
  );
  const { data, error, isError, isPending, isFetching, refetch } =
    useSearchItems(filters);

  useEffect(() => {
    if (!filtersOpen) {
      return;
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setFiltersOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [filtersOpen]);

  function updateFilters(patch: FilterPatch) {
    const nextFilters = {
      ...filters,
      ...patch,
      page: patch.page ?? 0,
    };
    setSearchParams(buildSearchParams(nextFilters));
  }

  function resetFilters() {
    setSearchParams({});
  }

  const totalElements = data?.totalElements ?? 0;
  const totalPages = data?.totalPages ?? 0;
  const items = data?.content ?? [];

  return (
    <PageContainer className="max-w-6xl">
      <Card className="overflow-hidden">
        <CardHeader className="bg-primary-navy text-primary-foreground">
          <CardTitle className="text-2xl">Tìm đồ thất lạc</CardTitle>
          <CardDescription className="text-primary-foreground/80">
            Tìm theo từ khóa, loại bài, danh mục, khuôn viên, trạng thái và
            khoảng ngày.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 p-5">
          <SearchBar
            defaultValue={filters.keyword ?? ""}
            onSearch={(keyword) =>
              updateFilters({ keyword: keyword || undefined })
            }
            placeholder="Nhập tên món đồ, màu sắc, thương hiệu hoặc mô tả..."
            size="large"
          />
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <Button
              onClick={() => setFiltersOpen(true)}
              type="button"
              variant="outline"
            >
              <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />
              Bộ lọc
            </Button>
            <p className="text-sm font-semibold text-muted-foreground">
              {totalElements} kết quả
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
        <aside className="sticky top-24 hidden rounded-xl border bg-card p-4 shadow-card lg:block">
          <div className="mb-4 flex items-center gap-2">
            <Filter aria-hidden="true" className="h-4 w-4 text-primary" />
            <h2 className="font-semibold">Bộ lọc</h2>
          </div>
          <FilterControls
            filters={filters}
            onReset={resetFilters}
            onUpdate={updateFilters}
          />
        </aside>

        <section className="min-w-0 space-y-4">
          {!isPending && !isError ? (
            <div className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold">Kết quả tìm kiếm</h2>
                <p className="text-sm text-muted-foreground">
                  {totalElements} bài đăng phù hợp
                </p>
              </div>
              {totalPages > 0 ? (
                <p className="text-sm text-muted-foreground">
                  Trang {filters.page + 1} / {totalPages}
                </p>
              ) : null}
            </div>
          ) : null}

          {isPending ? (
            <section aria-label="Đang tải kết quả tìm kiếm">
              <LoadingSkeleton count={4} />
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
              title="Không thể tải kết quả tìm kiếm"
            />
          ) : null}

          {!isPending && !isError && items.length === 0 ? (
            <EmptyState
              action={
                <Button onClick={resetFilters} type="button" variant="outline">
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                  Xóa bộ lọc
                </Button>
              }
              description="Thử dùng từ khóa ngắn hơn, đổi khuôn viên hoặc mở rộng khoảng thời gian."
              icon={Search}
              title="Không tìm thấy bài đăng phù hợp"
            />
          ) : null}

          {items.length > 0 ? (
            <div
              aria-label="Kết quả tìm kiếm"
              className="grid gap-4 lg:grid-cols-2"
            >
              {items.map((item) => (
                <ItemPostCard item={item} key={item.id} />
              ))}
            </div>
          ) : null}

          <Pagination
            currentPage={filters.page}
            disabled={isFetching}
            onPageChange={(page) => updateFilters({ page })}
            totalPages={totalPages}
          />
        </section>
      </div>

      {filtersOpen ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-[100] bg-slate-950/35 backdrop-blur-sm lg:hidden"
          role="dialog"
        >
          <div className="ml-auto flex h-full w-[min(92vw,360px)] flex-col bg-card shadow-raised">
            <header className="flex items-center justify-between border-b p-4">
              <div className="flex items-center gap-2">
                <Filter aria-hidden="true" className="h-4 w-4 text-primary" />
                <h2 className="font-semibold">Bộ lọc</h2>
              </div>
              <Button
                aria-label="Đóng bộ lọc"
                onClick={() => setFiltersOpen(false)}
                size="icon"
                type="button"
                variant="ghost"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </Button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <FilterControls
                filters={filters}
                onReset={() => {
                  resetFilters();
                  setFiltersOpen(false);
                }}
                onUpdate={updateFilters}
              />
            </div>
          </div>
        </div>
      ) : null}
    </PageContainer>
  );
}

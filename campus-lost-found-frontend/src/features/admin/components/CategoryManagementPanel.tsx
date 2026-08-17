import { Loader2, Pencil, Plus, ToggleLeft, ToggleRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateAdminCategory,
  useUpdateAdminCategory,
} from "@/features/admin/hooks/useAdminCategories";
import type { CreateCategoryRequest } from "@/features/admin/types/admin.types";
import { useCategories } from "@/features/items/hooks/useTaxonomy";
import type { CategoryResponse } from "@/features/items/types/item.types";
import { getApiErrorMessage } from "@/utils/apiError";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function cleanOptional(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function parseSortOrder(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function promptValue(label: string, currentValue: string | number | null) {
  const nextValue = window.prompt(label, currentValue?.toString() ?? "");
  if (nextValue === null) {
    return null;
  }

  return nextValue.trim();
}

export function CategoryManagementPanel() {
  const categoriesQuery = useCategories();
  const createMutation = useCreateAdminCategory();
  const updateMutation = useUpdateAdminCategory();
  const [form, setForm] = useState({
    description: "",
    iconUrl: "",
    name: "",
    slug: "",
    sortOrder: "",
  });
  const [errorMessage, setErrorMessage] = useState("");

  async function createCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const request: CreateCategoryRequest = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: cleanOptional(form.description),
      iconUrl: cleanOptional(form.iconUrl),
      sortOrder: parseSortOrder(form.sortOrder),
    };

    if (!request.name || !request.slug) {
      setErrorMessage("Vui lòng nhập tên danh mục và slug.");
      return;
    }

    if (!slugPattern.test(request.slug)) {
      setErrorMessage("Slug chỉ được dùng chữ thường, số và dấu gạch ngang.");
      return;
    }

    setErrorMessage("");
    try {
      await createMutation.mutateAsync(request);
      setForm({
        description: "",
        iconUrl: "",
        name: "",
        slug: "",
        sortOrder: "",
      });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  async function updateCategoryName(category: CategoryResponse) {
    const name = promptValue("Tên danh mục mới", category.name);
    if (!name) {
      return;
    }

    setErrorMessage("");
    try {
      await updateMutation.mutateAsync({
        categoryId: category.id,
        request: { name },
      });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  async function updateCategorySlug(category: CategoryResponse) {
    const slug = promptValue("Slug danh mục mới", category.slug);
    if (!slug) {
      return;
    }

    if (!slugPattern.test(slug)) {
      setErrorMessage("Slug chỉ được dùng chữ thường, số và dấu gạch ngang.");
      return;
    }

    setErrorMessage("");
    try {
      await updateMutation.mutateAsync({
        categoryId: category.id,
        request: { slug },
      });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  async function updateCategorySortOrder(category: CategoryResponse) {
    const sortOrder = promptValue("Thứ tự sắp xếp mới", category.sortOrder);
    if (sortOrder === null) {
      return;
    }

    setErrorMessage("");
    try {
      await updateMutation.mutateAsync({
        categoryId: category.id,
        request: { sortOrder: parseSortOrder(sortOrder) },
      });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  async function toggleCategory(category: CategoryResponse) {
    const nextActive = !category.active;
    if (
      !window.confirm(
        nextActive
          ? "Kích hoạt danh mục này?"
          : "Tắt danh mục này? Danh mục sẽ không còn nằm trong danh sách công khai.",
      )
    ) {
      return;
    }

    setErrorMessage("");
    try {
      await updateMutation.mutateAsync({
        categoryId: category.id,
        request: { active: nextActive },
      });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending;
  const categories = categoriesQuery.data ?? [];

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>Tạo danh mục</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={(event) => void createCategory(event)}>
            <div className="space-y-1">
              <label className="text-sm font-medium" htmlFor="category-name">
                Tên
              </label>
              <Input
                id="category-name"
                maxLength={100}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                value={form.name}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium" htmlFor="category-slug">
                Đường dẫn slug
              </label>
              <Input
                id="category-slug"
                maxLength={100}
                onChange={(event) =>
                  setForm((current) => ({ ...current, slug: event.target.value }))
                }
                placeholder="student-card"
                value={form.slug}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium" htmlFor="category-description">
                Mô tả
              </label>
              <Textarea
                id="category-description"
                maxLength={500}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                value={form.description}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-sm font-medium" htmlFor="category-icon">
                  URL biểu tượng
                </label>
                <Input
                  id="category-icon"
                  maxLength={500}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      iconUrl: event.target.value,
                    }))
                  }
                  value={form.iconUrl}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium" htmlFor="category-sort">
                  Thứ tự
                </label>
                <Input
                  id="category-sort"
                  inputMode="numeric"
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      sortOrder: event.target.value,
                    }))
                  }
                  value={form.sortOrder}
                />
              </div>
            </div>
            {errorMessage ? (
              <p className="text-sm text-destructive" role="alert">
                {errorMessage}
              </p>
            ) : null}
            <Button disabled={isPending} type="submit">
              {createMutation.isPending ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Plus aria-hidden="true" className="h-4 w-4" />
              )}
              Tạo danh mục
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Danh mục đang hoạt động</CardTitle>
          <p className="text-sm text-muted-foreground">
            Khu vực quản trị hỗ trợ tạo và cập nhật danh mục. Danh sách hiện
            chỉ hiển thị các danh mục đang hoạt động.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {categoriesQuery.isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div className="h-16 rounded-md bg-secondary" key={index} />
              ))}
            </div>
          ) : null}

          {categoriesQuery.isError ? (
            <ErrorState
              action={
                <Button
                  onClick={() => void categoriesQuery.refetch()}
                  type="button"
                  variant="outline"
                >
                  Thử lại
                </Button>
              }
              message={getApiErrorMessage(categoriesQuery.error)}
            />
          ) : null}

          {!categoriesQuery.isLoading &&
          !categoriesQuery.isError &&
          categories.length === 0 ? (
            <EmptyState
              description="Chưa có danh mục đang hoạt động nào."
              title="Chưa có danh mục"
            />
          ) : null}

          {categories.map((category) => (
            <div
              className="flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between"
              key={category.id}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{category.name}</p>
                  <Badge variant={category.active ? "active" : "closed"}>
                    {category.active ? "Đang hoạt động" : "Tạm tắt"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{category.slug}</p>
                {category.description ? (
                  <p className="break-words text-sm text-muted-foreground">
                    {category.description}
                  </p>
                ) : null}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <Button
                  disabled={isPending}
                  onClick={() => void updateCategoryName(category)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <Pencil aria-hidden="true" className="h-4 w-4" />
                  Tên
                </Button>
                <Button
                  disabled={isPending}
                  onClick={() => void updateCategorySlug(category)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <Pencil aria-hidden="true" className="h-4 w-4" />
                  Đường dẫn slug
                </Button>
                <Button
                  disabled={isPending}
                  onClick={() => void updateCategorySortOrder(category)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <Pencil aria-hidden="true" className="h-4 w-4" />
                  Thứ tự
                </Button>
                <Button
                  disabled={isPending}
                  onClick={() => void toggleCategory(category)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {category.active ? (
                    <ToggleRight aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <ToggleLeft aria-hidden="true" className="h-4 w-4" />
                  )}
                  {category.active ? "Tắt" : "Kích hoạt"}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

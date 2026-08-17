import { AlertCircle } from "lucide-react";
import { useCategories } from "@/features/items/hooks/useTaxonomy";
import { cn } from "@/utils/cn";

interface CategorySelectProps {
  disabled?: boolean;
  error?: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
}

export function CategorySelect({
  disabled,
  error,
  id,
  onChange,
  value,
}: CategorySelectProps) {
  const { data: categories, isError, isPending } = useCategories();

  return (
    <div className="space-y-2">
      <select
        aria-invalid={Boolean(error)}
        className={cn(
          "h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          error && "border-destructive focus-visible:ring-destructive",
        )}
        disabled={disabled || isPending || isError}
        id={id}
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        <option value="">
          {isPending ? "Đang tải danh mục..." : "Chọn danh mục"}
        </option>
        {categories?.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      {isError ? (
        <p className="flex items-center gap-1 text-xs text-destructive">
          <AlertCircle aria-hidden="true" className="h-3.5 w-3.5" />
          Không thể tải danh mục. Hãy thử lại sau.
        </p>
      ) : null}
      {!isPending && !isError && categories?.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          Chưa có danh mục khả dụng.
        </p>
      ) : null}
    </div>
  );
}

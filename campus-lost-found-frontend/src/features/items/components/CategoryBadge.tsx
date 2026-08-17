import { Tag } from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { CategorySummary } from "@/features/items/types/item.types";

interface CategoryBadgeProps {
  category?: CategorySummary | null;
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  return (
    <StatusBadge
      className="bg-secondary text-secondary-foreground"
      icon={Tag}
      label={category?.name ?? "Chưa phân loại"}
      variant="secondary"
    />
  );
}

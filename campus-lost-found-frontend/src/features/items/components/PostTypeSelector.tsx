import { HandHeart, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PostType } from "@/features/items/types/item.types";
import { cn } from "@/utils/cn";

interface PostTypeSelectorProps {
  disabled?: boolean;
  value: PostType;
  onChange: (value: PostType) => void;
}

const postTypes = [
  {
    value: "LOST",
    label: "Tôi bị mất đồ",
    description: "Đăng tin về đồ bạn làm thất lạc.",
    icon: SearchX,
  },
  {
    value: "FOUND",
    label: "Tôi nhặt được đồ",
    description: "Đăng tin về đồ bạn đã nhặt được.",
    icon: HandHeart,
  },
] satisfies Array<{
  value: PostType;
  label: string;
  description: string;
  icon: typeof SearchX;
}>;

export function PostTypeSelector({
  disabled,
  onChange,
  value,
}: PostTypeSelectorProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
      {postTypes.map((type) => {
        const Icon = type.icon;
        const isSelected = value === type.value;
        const selectedClassName =
          type.value === "LOST"
            ? "border-lost bg-lost-soft text-lost-foreground"
            : "border-found bg-found-soft text-found-foreground";

        return (
          <Button
            aria-checked={isSelected}
            className={cn(
              "h-full min-h-24 w-full items-start justify-start gap-3 whitespace-normal rounded-xl p-3 text-left",
              isSelected && selectedClassName,
            )}
            disabled={disabled}
            key={type.value}
            onClick={() => onChange(type.value)}
            role="radio"
            type="button"
            variant="outline"
          >
            <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block whitespace-normal text-sm font-semibold [overflow-wrap:anywhere]">
                {type.label}
              </span>
              <span className="block whitespace-normal text-xs font-normal text-muted-foreground [overflow-wrap:anywhere]">
                {type.description}
              </span>
            </span>
          </Button>
        );
      })}
    </div>
  );
}

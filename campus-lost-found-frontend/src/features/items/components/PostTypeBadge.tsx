import { HandHeart, SearchX } from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { POST_TYPE_LABELS } from "@/constants/displayLabels";
import type { PostType } from "@/types/item";

const postTypeConfig = {
  LOST: {
    icon: SearchX,
    label: POST_TYPE_LABELS.LOST,
    variant: "lost",
  },
  FOUND: {
    icon: HandHeart,
    label: POST_TYPE_LABELS.FOUND,
    variant: "found",
  },
} as const;

interface PostTypeBadgeProps {
  type: PostType;
}

export function PostTypeBadge({ type }: PostTypeBadgeProps) {
  const config = postTypeConfig[type];

  return (
    <StatusBadge
      icon={config.icon}
      label={config.label}
      variant={config.variant}
    />
  );
}

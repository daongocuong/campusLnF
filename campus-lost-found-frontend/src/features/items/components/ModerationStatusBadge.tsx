import { Clock3, Eye, EyeOff } from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { MODERATION_STATUS_LABELS } from "@/constants/displayLabels";
import type { ModerationStatus } from "@/types/item";

const moderationStatusConfig = {
  PENDING: {
    icon: Clock3,
    label: MODERATION_STATUS_LABELS.PENDING,
    variant: "secondary",
  },
  VISIBLE: {
    icon: Eye,
    label: MODERATION_STATUS_LABELS.VISIBLE,
    variant: "secondary",
  },
  HIDDEN: {
    icon: EyeOff,
    label: MODERATION_STATUS_LABELS.HIDDEN,
    variant: "hidden",
  },
} as const;

interface ModerationStatusBadgeProps {
  status: ModerationStatus;
}

export function ModerationStatusBadge({ status }: ModerationStatusBadgeProps) {
  const config = moderationStatusConfig[status];

  return (
    <StatusBadge
      icon={config.icon}
      label={config.label}
      variant={config.variant}
    />
  );
}

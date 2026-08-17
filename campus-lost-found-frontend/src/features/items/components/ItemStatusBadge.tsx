import { CheckCircle2, Clock3, Lock, Radio, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ITEM_STATUS_LABELS } from "@/constants/displayLabels";
import type { ItemStatus } from "@/types/item";

const itemStatusConfig = {
  ACTIVE: {
    icon: Radio,
    label: ITEM_STATUS_LABELS.ACTIVE,
    variant: "active",
  },
  RESOLVED: {
    icon: CheckCircle2,
    label: ITEM_STATUS_LABELS.RESOLVED,
    variant: "resolved",
  },
  EXPIRED: {
    icon: Clock3,
    label: ITEM_STATUS_LABELS.EXPIRED,
    variant: "expired",
  },
  CLOSED: {
    icon: Lock,
    label: ITEM_STATUS_LABELS.CLOSED,
    variant: "closed",
  },
  DELETED: {
    icon: Trash2,
    label: ITEM_STATUS_LABELS.DELETED,
    variant: "destructive",
  },
} as const;

interface ItemStatusBadgeProps {
  status: ItemStatus;
}

export function ItemStatusBadge({ status }: ItemStatusBadgeProps) {
  const config = itemStatusConfig[status];

  return (
    <StatusBadge
      icon={config.icon}
      label={config.label}
      variant={config.variant}
    />
  );
}

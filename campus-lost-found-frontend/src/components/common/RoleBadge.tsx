import { Shield, ShieldCheck, UserRound } from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ROLE_LABELS } from "@/constants/displayLabels";
import type { Role } from "@/types/auth";

const roleConfig = {
  USER: {
    icon: UserRound,
    label: ROLE_LABELS.USER,
    variant: "secondary",
  },
  STAFF: {
    icon: Shield,
    label: ROLE_LABELS.STAFF,
    variant: "resolved",
  },
  ADMIN: {
    icon: ShieldCheck,
    label: ROLE_LABELS.ADMIN,
    variant: "default",
  },
} as const;

interface RoleBadgeProps {
  role: Role;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const config = roleConfig[role];

  return (
    <StatusBadge
      icon={config.icon}
      label={config.label}
      variant={config.variant}
    />
  );
}

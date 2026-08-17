import type { LucideIcon } from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { cn } from "@/utils/cn";

interface StatusBadgeProps extends Omit<BadgeProps, "children"> {
  icon?: LucideIcon;
  label: string;
}

export function StatusBadge({
  className,
  icon: Icon,
  label,
  variant = "secondary",
}: StatusBadgeProps) {
  return (
    <Badge className={cn("select-none", className)} variant={variant}>
      {Icon ? <Icon aria-hidden="true" className="h-3.5 w-3.5" /> : null}
      <span>{label}</span>
    </Badge>
  );
}

import { cva } from "class-variance-authority";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-semibold leading-5 transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground",
        outline: "text-foreground",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground",
        lost: "border-transparent bg-lost-soft text-lost-foreground",
        found: "border-transparent bg-found-soft text-found-foreground",
        success: "border-transparent bg-status-active text-status-activeForeground",
        warning: "border-transparent bg-status-expired text-status-expiredForeground",
        active:
          "border-transparent bg-status-active text-status-activeForeground",
        resolved:
          "border-transparent bg-status-resolved text-status-resolvedForeground",
        closed:
          "border-transparent bg-status-closed text-status-closedForeground",
        expired:
          "border-transparent bg-status-expired text-status-expiredForeground",
        hidden:
          "border-transparent bg-status-hidden text-status-hiddenForeground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

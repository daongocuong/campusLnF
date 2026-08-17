import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

interface LoadingStateProps {
  label?: string;
  className?: string;
}

export function LoadingState({
  className,
  label = "Đang tải dữ liệu",
}: LoadingStateProps) {
  return (
    <div
      aria-live="polite"
      className={cn(
        "flex items-center justify-center gap-2 rounded-xl border bg-card p-6 text-sm text-muted-foreground shadow-card",
        className,
      )}
      role="status"
    >
      <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
      <span>{label}</span>
    </div>
  );
}

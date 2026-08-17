import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface ErrorStateProps {
  title?: string;
  message: string;
  action?: ReactNode;
  className?: string;
}

export function ErrorState({
  action,
  className,
  message,
  title = "Không thể tải dữ liệu",
}: ErrorStateProps) {
  return (
    <section
      className={cn(
        "rounded-xl border border-destructive/30 bg-card p-5 shadow-card",
        className,
      )}
      role="alert"
    >
      <div className="flex gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle aria-hidden="true" className="h-5 w-5" />
        </div>
        <div className="min-w-0 space-y-1">
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-sm leading-6 text-muted-foreground">{message}</p>
          {action ? <div className="pt-3">{action}</div> : null}
        </div>
      </div>
    </section>
  );
}

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/cn";

interface LoadingSkeletonProps {
  className?: string;
  count?: number;
  variant?: "card" | "row" | "message";
}

export function LoadingSkeleton({
  className,
  count = 3,
  variant = "card",
}: LoadingSkeletonProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: count }).map((_, index) => {
        if (variant === "row") {
          return (
            <div className="rounded-xl border bg-card p-4 shadow-card" key={index}>
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-8 w-20" />
              </div>
            </div>
          );
        }

        if (variant === "message") {
          return (
            <div
              className={cn(
                "flex",
                index % 2 === 0 ? "justify-start" : "justify-end",
              )}
              key={index}
            >
              <Skeleton className="h-12 w-2/3 rounded-2xl" />
            </div>
          );
        }

        return (
          <div className="rounded-xl border bg-card p-4 shadow-card" key={index}>
            <div className="flex items-center gap-3">
              <Skeleton className="h-11 w-11 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="mt-4 h-5 w-3/4" />
            <Skeleton className="mt-3 aspect-[16/10] w-full rounded-lg" />
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

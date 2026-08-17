import type { PropsWithChildren } from "react";
import { cn } from "@/utils/cn";

interface PageContainerProps extends PropsWithChildren {
  className?: string;
}

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div className={cn("mx-auto w-full max-w-[720px] space-y-5", className)}>
      {children}
    </div>
  );
}

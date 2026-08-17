import { MapPinned } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";

interface AppLogoProps {
  className?: string;
  compact?: boolean;
}

export function AppLogo({ className, compact = false }: AppLogoProps) {
  return (
    <Link
      aria-label="Campus Lost & Found"
      className={cn(
        "inline-flex min-w-0 items-center gap-2 rounded-md font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      to="/"
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-navy text-primary-foreground shadow-card">
        <MapPinned aria-hidden="true" className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="hidden min-w-0 leading-tight sm:block">
          <span className="block truncate text-sm text-muted-foreground">Campus</span>
          <span className="block truncate text-base font-bold text-primary-navy">
            Lost & Found
          </span>
        </span>
      )}
    </Link>
  );
}

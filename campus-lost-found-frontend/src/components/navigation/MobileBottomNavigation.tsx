import { NavLink } from "react-router-dom";
import { mobileNavItems } from "@/routes/navigation";
import { cn } from "@/utils/cn";

function tabClassName(isActive: boolean) {
  return cn(
    "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[11px] font-semibold text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    isActive && "bg-accent text-accent-foreground",
  );
}

export function MobileBottomNavigation() {
  return (
    <nav
      aria-label="Điều hướng mobile"
      className="fixed inset-x-0 bottom-0 z-50 border-t bg-card/95 px-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 shadow-raised backdrop-blur md:hidden"
    >
      <div className="mx-auto flex h-14 max-w-md items-center gap-1">
        {mobileNavItems.map((item) => (
          <NavLink
            className={({ isActive }) => tabClassName(isActive)}
            end={item.end}
            key={item.path}
            to={item.path}
          >
            <item.icon aria-hidden="true" className="h-5 w-5" />
            <span className="max-w-full truncate">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

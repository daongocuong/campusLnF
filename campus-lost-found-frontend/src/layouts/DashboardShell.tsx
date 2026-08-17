import type { ReactNode } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { AppLogo } from "@/components/common/AppLogo";
import { UserMenu } from "@/components/navigation/UserMenu";
import { Button } from "@/components/ui/button";
import type { NavigationItem } from "@/routes/navigation";
import { cn } from "@/utils/cn";

interface DashboardShellProps {
  eyebrow: string;
  navItems: NavigationItem[];
  title: string;
  toolbar?: ReactNode;
}

function dashboardNavClassName(isActive: boolean) {
  return cn(
    "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    isActive && "bg-accent text-accent-foreground shadow-sm",
  );
}

export function DashboardShell({
  eyebrow,
  navItems,
  title,
  toolbar,
}: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen w-full max-w-screen-2xl md:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden border-r bg-card px-4 py-5 shadow-sm md:block">
          <AppLogo />
          <nav aria-label={title} className="mt-8 space-y-1">
            {navItems.map((item) => (
              <NavLink
                className={({ isActive }) => dashboardNavClassName(isActive)}
                end={item.end}
                key={item.path}
                to={item.path}
              >
                <item.icon aria-hidden="true" className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-40 border-b bg-card/95 px-4 py-3 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/90">
            <div className="flex min-h-10 items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {eyebrow}
                </p>
                <h1 className="truncate text-lg font-semibold">{title}</h1>
              </div>
              <div className="flex items-center gap-2">
                {toolbar}
                <UserMenu />
                <Button asChild size="sm" variant="outline">
                  <NavLink to="/">Về trang chủ</NavLink>
                </Button>
              </div>
            </div>

            <nav
              aria-label={`${title} mobile`}
              className="mt-3 flex gap-2 overflow-x-auto pb-1 md:hidden"
            >
              {navItems.map((item) => (
                <NavLink
                  className={({ isActive }) =>
                    cn(
                      "inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border px-3 text-sm font-semibold text-muted-foreground",
                      isActive &&
                        "border-primary bg-accent text-accent-foreground",
                    )
                  }
                  end={item.end}
                  key={item.path}
                  to={item.path}
                >
                  <item.icon aria-hidden="true" className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </header>

          <main className="px-4 py-5 md:px-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

import { Outlet, useLocation } from "react-router-dom";
import { AppHeader } from "@/components/navigation/AppHeader";
import { LeftSidebar } from "@/components/navigation/LeftSidebar";
import { MobileBottomNav } from "@/components/navigation/MobileBottomNav";
import { RightSidebar } from "@/components/navigation/RightSidebar";
import { cn } from "@/utils/cn";

export function MainLayout() {
  const location = useLocation();
  const isMessagesRoute = location.pathname.startsWith("/messages");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />
      <div
        className={cn(
          "mx-auto grid w-full max-w-screen-2xl grid-cols-1 gap-4 px-3 pb-[calc(5rem+env(safe-area-inset-bottom))] pt-4 md:grid-cols-[76px_minmax(0,1fr)] md:px-4 md:pb-6",
          isMessagesRoute
            ? "xl:grid-cols-[240px_minmax(0,1fr)]"
            : "xl:grid-cols-[260px_minmax(0,1fr)_320px]",
        )}
      >
        <LeftSidebar />
        <main className="min-w-0">
          <Outlet />
        </main>
        {isMessagesRoute ? null : <RightSidebar />}
      </div>
      <MobileBottomNav />
    </div>
  );
}

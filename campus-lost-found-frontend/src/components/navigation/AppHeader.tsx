import { MessageCircle } from "lucide-react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { AppLogo } from "@/components/common/AppLogo";
import { SearchInput } from "@/components/common/SearchInput";
import { UserMenu } from "@/components/navigation/UserMenu";
import { Button } from "@/components/ui/button";
import { useUnreadCount } from "@/features/conversations/hooks/useUnreadCount";
import { NotificationDropdown } from "@/features/notifications/components/NotificationDropdown";
import { headerNavItems } from "@/routes/navigation";
import { cn } from "@/utils/cn";

function navClassName(isActive: boolean) {
  return cn(
    "flex h-11 min-w-24 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    isActive && "bg-accent text-accent-foreground",
  );
}

export function AppHeader() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { data: unreadData } = useUnreadCount();
  const currentKeyword = searchParams.get("keyword") ?? searchParams.get("q") ?? "";
  const unreadCount = unreadData?.unreadCount ?? 0;

  return (
    <header className="sticky top-0 z-50 border-b bg-card/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/90">
      <div className="mx-auto grid h-16 w-full max-w-screen-2xl grid-cols-[auto_1fr_auto] items-center gap-3 px-3 md:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <AppLogo />
          <SearchInput
            className="hidden w-[min(34vw,320px)] sm:block"
            defaultValue={currentKeyword}
            onSearch={(query) => {
              navigate(
                query
                  ? `/search?keyword=${encodeURIComponent(query)}`
                  : "/search",
              );
            }}
          />
        </div>

        <nav
          aria-label="Điều hướng chính"
          className="hidden justify-center gap-1 lg:flex"
        >
          {headerNavItems.map((item) => (
            <NavLink
              className={({ isActive }) => navClassName(isActive)}
              end={item.end}
              key={item.path}
              to={item.path}
            >
              <item.icon aria-hidden="true" className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-1">
          <Button
            aria-label={
              unreadCount > 0
                ? `Mở tin nhắn, ${unreadCount} hội thoại chưa đọc`
                : "Mở tin nhắn"
            }
            asChild
            size="icon"
            variant="ghost"
          >
            <NavLink className="relative" to="/messages">
              <MessageCircle aria-hidden="true" className="h-5 w-5" />
              {unreadCount > 0 ? (
                <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-destructive px-1 text-[11px] font-bold leading-none text-destructive-foreground">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              ) : null}
            </NavLink>
          </Button>
          <NotificationDropdown />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

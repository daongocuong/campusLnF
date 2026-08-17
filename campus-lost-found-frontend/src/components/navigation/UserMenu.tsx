import {
  ChevronDown,
  FileWarning,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RoleBadge } from "@/components/common/RoleBadge";
import { UserAvatar } from "@/components/common/UserAvatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/useAuth";

export function UserMenu() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  if (!user) {
    return null;
  }

  function handleLogout() {
    logout();
    setIsOpen(false);
    navigate("/login", { replace: true });
  }

  const adminPath = user.role === "ADMIN" ? "/admin" : "/staff";
  const adminLabel = user.role === "ADMIN" ? "Quản trị hệ thống" : "Khu vực nhân viên";
  const canOpenAdminArea = user.role === "ADMIN" || user.role === "STAFF";

  return (
    <div className="relative" ref={rootRef}>
      <button
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="flex h-11 items-center gap-2 rounded-full px-1.5 pr-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => setIsOpen((value) => !value)}
        type="button"
      >
        <UserAvatar className="h-9 w-9" name={user.fullName} />
        <span className="hidden max-w-32 truncate text-sm font-semibold xl:inline">
          {user.fullName}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="h-4 w-4 text-muted-foreground"
        />
      </button>

      {isOpen ? (
        <div
          className="absolute right-0 top-12 z-50 w-72 rounded-xl border bg-popover p-2 text-popover-foreground shadow-raised"
          role="menu"
        >
          <div className="flex items-center gap-3 rounded-lg p-3">
            <UserAvatar name={user.fullName} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
              <div className="mt-2">
                <RoleBadge role={user.role} />
              </div>
            </div>
          </div>

          <div className="my-2 border-t" />

          {canOpenAdminArea ? (
            <Button
              asChild
              className="w-full justify-start"
              onClick={() => setIsOpen(false)}
              variant="ghost"
            >
              <Link role="menuitem" to={adminPath}>
                <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                {adminLabel}
              </Link>
            </Button>
          ) : null}
          <Button
            asChild
            className="w-full justify-start"
            onClick={() => setIsOpen(false)}
            variant="ghost"
          >
            <Link role="menuitem" to="/profile">
              <UserRound aria-hidden="true" className="h-4 w-4" />
              Hồ sơ
            </Link>
          </Button>
          <Button
            asChild
            className="w-full justify-start"
            onClick={() => setIsOpen(false)}
            variant="ghost"
          >
            <Link role="menuitem" to="/reports">
              <FileWarning aria-hidden="true" className="h-4 w-4" />
              Báo cáo của tôi
            </Link>
          </Button>
          <Button
            className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={handleLogout}
            role="menuitem"
            type="button"
            variant="ghost"
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
            Đăng xuất
          </Button>
        </div>
      ) : null}
    </div>
  );
}

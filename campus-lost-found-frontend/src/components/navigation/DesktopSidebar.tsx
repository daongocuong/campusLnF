import { NavLink } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { mainNavItems } from "@/routes/navigation";
import { cn } from "@/utils/cn";

function navItemClassName(isActive: boolean) {
  return cn(
    "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:justify-center xl:justify-start",
    isActive && "bg-card text-primary shadow-card",
  );
}

export function DesktopSidebar() {
  const currentYear = new Date().getFullYear();

  return (
    <aside
      aria-label="Lối tắt ứng dụng"
      className="sticky top-20 hidden max-h-[calc(100vh-6rem)] overflow-y-auto pb-4 md:block"
    >
      <nav className="space-y-1">
        {mainNavItems.map((item) => (
          <NavLink
            className={({ isActive }) => navItemClassName(isActive)}
            end={item.end}
            key={item.path}
            title={item.label}
            to={item.path}
          >
            <item.icon aria-hidden="true" className="h-5 w-5" />
            <span className="hidden truncate xl:inline">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <section className="mt-5 hidden rounded-xl border bg-card p-4 shadow-card xl:block">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Campus
          </h2>
          <Badge variant="resolved">Sinh viên</Badge>
        </div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Tìm lại đồ thất lạc, đăng vật phẩm nhặt được và theo dõi trao đổi trong
          một không gian riêng cho campus.
        </p>
        <footer className="mt-4 border-t pt-3 text-xs text-muted-foreground">
          © {currentYear} Campus Lost & Found
        </footer>
      </section>
    </aside>
  );
}

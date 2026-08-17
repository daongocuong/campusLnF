import { DashboardShell } from "@/layouts/DashboardShell";
import { adminNavItems } from "@/routes/navigation";

export function AdminLayout() {
  return (
    <DashboardShell
      eyebrow="ADMIN"
      navItems={adminNavItems}
      title="Quản trị hệ thống"
    />
  );
}

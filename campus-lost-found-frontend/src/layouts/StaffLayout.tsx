import { DashboardShell } from "@/layouts/DashboardShell";
import { staffNavItems } from "@/routes/navigation";

export function StaffLayout() {
  return (
    <DashboardShell
      eyebrow="STAFF"
      navItems={staffNavItems}
      title="Công cụ kiểm duyệt"
    />
  );
}

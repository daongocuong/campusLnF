import { CategoryManagementPanel } from "@/features/admin/components/CategoryManagementPanel";

export function AdminCategoriesPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section className="rounded-lg border bg-card p-4 shadow-card">
        <h2 className="text-lg font-semibold">Quản lý danh mục</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Tạo và cập nhật danh mục bằng công cụ quản trị hiện có. Danh sách
          danh mục đã tắt hiện chưa được hỗ trợ.
        </p>
      </section>
      <CategoryManagementPanel />
    </div>
  );
}

import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { UniversityManagementPanel } from "@/features/admin/components/UniversityManagementPanel";

export function AdminUniversitiesPage() {
  return (
    <PageContainer className="max-w-7xl">
      <PageHeader
        description="Thêm, chỉnh sửa và tắt trường đại học dùng trong form đăng bài."
        title="Quản lý trường đại học"
      />
      <UniversityManagementPanel />
    </PageContainer>
  );
}

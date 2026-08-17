import {
  CheckCircle2,
  EyeOff,
  FileWarning,
  Lock,
  MessageCircle,
  Radio,
  Shield,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { StatCard } from "@/components/common/StatCard";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAdminDashboard } from "@/features/admin/hooks/useAdminDashboard";
import { getApiErrorMessage } from "@/utils/apiError";

export function AdminDashboardPage() {
  const dashboardQuery = useAdminDashboard();
  const dashboard = dashboardQuery.data;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {dashboardQuery.isError ? (
        <ErrorState
          action={
            <Button
              onClick={() => void dashboardQuery.refetch()}
              type="button"
              variant="outline"
            >
              Thử lại
            </Button>
          }
          message={getApiErrorMessage(dashboardQuery.error)}
        />
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          description="Tất cả tài khoản trong hệ thống."
          icon={Users}
          label="Người dùng"
          value={dashboard?.totalUsers ?? 0}
        />
        <StatCard
          description="Tài khoản có vai trò nhân viên."
          icon={Shield}
          label="Nhân viên"
          value={dashboard?.totalStaff ?? 0}
        />
        <StatCard
          description="Bài đăng đang hoạt động."
          icon={Radio}
          label="Bài đang mở"
          value={dashboard?.openItems ?? 0}
        />
        <StatCard
          description="Báo cáo người dùng đang mở."
          icon={FileWarning}
          label="Báo cáo đang mở"
          value={dashboard?.openReports ?? 0}
        />
        <StatCard
          description="Bài đăng đã giải quyết."
          icon={CheckCircle2}
          label="Bài đã giải quyết"
          value={dashboard?.resolvedItems ?? 0}
        />
        <StatCard
          description="Bài đăng đã đóng."
          icon={Lock}
          label="Bài đã đóng"
          value={dashboard?.closedItems ?? 0}
        />
        <StatCard
          description="Bị ẩn bởi kiểm duyệt."
          icon={EyeOff}
          label="Bài bị ẩn"
          value={dashboard?.hiddenItems ?? 0}
        />
        <StatCard
          description="Hội thoại được tạo quanh các bài đăng."
          icon={MessageCircle}
          label="Hội thoại"
          value={dashboard?.totalConversations ?? 0}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Quản trị người dùng</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm leading-6 text-muted-foreground">
              Tìm tài khoản, lọc theo vai trò/trạng thái và đổi vai trò người
              dùng/nhân viên hoặc trạng thái hoạt động/tạm khóa.
            </p>
            <Button asChild variant="outline">
              <Link to="/admin/users">Quản lý người dùng</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Quản lý danh mục</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm leading-6 text-muted-foreground">
              Tạo danh mục và cập nhật danh mục đang hoạt động bằng công cụ
              quản trị.
            </p>
            <Button asChild variant="outline">
              <Link to="/admin/categories">Quản lý danh mục</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Nhật ký hệ thống</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm leading-6 text-muted-foreground">
              Xem lại các hành động kiểm duyệt, xử lý báo cáo và quản trị tài khoản.
            </p>
            <Button asChild variant="outline">
              <Link to="/admin/audit-logs">Mở nhật ký hệ thống</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

import { Link } from "react-router-dom";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getDefaultRouteForRole } from "@/features/auth/utils/roleRedirect";

export function NotFoundPage() {
  const { isAuthenticated, user } = useAuth();
  const targetPath = isAuthenticated && user ? getDefaultRouteForRole(user.role) : "/";

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4">
      <EmptyState
        action={
          <Button asChild>
            <Link to={targetPath}>Về trang chủ</Link>
          </Button>
        }
        description="Đường dẫn này không tồn tại trong Campus Lost & Found."
        title="404 - Không tìm thấy trang"
      />
    </main>
  );
}

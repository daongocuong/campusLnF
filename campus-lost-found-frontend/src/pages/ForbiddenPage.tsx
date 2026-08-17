import { ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getDefaultRouteForRole } from "@/features/auth/utils/roleRedirect";

export function ForbiddenPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const homePath = user ? getDefaultRouteForRole(user.role) : "/login";

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4">
      <EmptyState
        action={
          <div className="flex flex-col justify-center gap-2 sm:flex-row">
            <Button onClick={() => navigate(homePath)} type="button">
              Về trang phù hợp
            </Button>
            <Button onClick={() => navigate(-1)} type="button" variant="outline">
              Quay lại
            </Button>
          </div>
        }
        description="Tài khoản hiện tại không đủ quyền truy cập khu vực này."
        icon={ShieldAlert}
        title="Bạn không có quyền truy cập"
      />
    </main>
  );
}

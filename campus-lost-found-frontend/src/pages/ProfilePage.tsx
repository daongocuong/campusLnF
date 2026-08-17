import { UserRound } from "lucide-react";
import { RoleBadge } from "@/components/common/RoleBadge";
import { StatusBadge } from "@/components/common/StatusBadge";
import { UserAvatar } from "@/components/common/UserAvatar";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { ACCOUNT_STATUS_LABELS } from "@/constants/displayLabels";
import { useAuth } from "@/features/auth/hooks/useAuth";

export function ProfilePage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        description="Thông tin tài khoản hiện tại của bạn."
        title="Hồ sơ"
      />
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <UserAvatar className="h-16 w-16 text-lg" name={user.fullName} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold">{user.fullName}</h2>
              <RoleBadge role={user.role} />
              <StatusBadge
                label={ACCOUNT_STATUS_LABELS[user.accountStatus]}
                variant="outline"
              />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
            <p className="text-sm text-muted-foreground">
              Mã campus: {user.campusCode}
            </p>
          </div>
          <UserRound aria-hidden="true" className="h-5 w-5 text-primary" />
        </CardContent>
      </Card>
    </PageContainer>
  );
}

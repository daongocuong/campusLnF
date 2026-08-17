import { Loader2 } from "lucide-react";
import { useState } from "react";
import { RoleBadge } from "@/components/common/RoleBadge";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  ACCOUNT_STATUS_LABELS,
  ROLE_LABELS,
} from "@/constants/displayLabels";
import {
  useUpdateAdminUserRole,
  useUpdateAdminUserStatus,
} from "@/features/admin/hooks/useAdminUsers";
import type { AdminUserResponse } from "@/features/admin/types/admin.types";
import {
  editableAccountStatusOptions,
  editableRoleOptions,
} from "@/features/admin/utils/adminLabels";
import type { AccountStatus, Role } from "@/features/auth/types/auth.types";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDateTime } from "@/utils/format";

interface AdminUserRowProps {
  user: AdminUserResponse;
}

function promptReason(message: string) {
  const reason = window.prompt(message);
  if (reason === null) {
    return null;
  }

  return reason.trim() || null;
}

export function AdminUserRow({ user }: AdminUserRowProps) {
  const statusMutation = useUpdateAdminUserStatus();
  const roleMutation = useUpdateAdminUserRole();
  const [errorMessage, setErrorMessage] = useState("");
  const isPending = statusMutation.isPending || roleMutation.isPending;

  async function updateStatus(status: AccountStatus) {
    if (status !== "ACTIVE" && status !== "SUSPENDED") {
      return;
    }

    const reason = promptReason(
      `Nhập lý do đổi trạng thái ${user.email} thành ${ACCOUNT_STATUS_LABELS[status]}:`,
    );
    if (reason === null) {
      return;
    }

    setErrorMessage("");
    try {
      await statusMutation.mutateAsync({
        userId: user.id,
        request: { status, reason },
      });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  async function updateRole(role: Role) {
    if (role === "ADMIN") {
      return;
    }

    const reason = promptReason(
      `Nhập lý do đổi vai trò ${user.email} thành ${ROLE_LABELS[role]}:`,
    );
    if (reason === null) {
      return;
    }

    setErrorMessage("");
    try {
      await roleMutation.mutateAsync({
        userId: user.id,
        request: { role, reason },
      });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  return (
    <tr className="border-b align-top">
      <td className="p-3">
        <div className="space-y-1">
          <p className="font-semibold text-foreground">{user.fullName}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <p className="text-xs text-muted-foreground">{user.campusCode}</p>
          {errorMessage ? (
            <p className="text-xs text-destructive" role="alert">
              {errorMessage}
            </p>
          ) : null}
        </div>
      </td>
      <td className="p-3">
        <RoleBadge role={user.role} />
      </td>
      <td className="p-3">
        <StatusBadge
          label={ACCOUNT_STATUS_LABELS[user.accountStatus]}
          variant="secondary"
        />
      </td>
      <td className="p-3 text-sm text-muted-foreground">
        {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "Chưa đăng nhập"}
      </td>
      <td className="min-w-56 p-3">
        <div className="grid gap-2">
          <label className="sr-only" htmlFor={`role-${user.id}`}>
            Đổi vai trò
          </label>
          <select
            className="h-9 rounded-md border bg-card px-2 text-sm"
            disabled={isPending}
            id={`role-${user.id}`}
            onChange={(event) => void updateRole(event.target.value as Role)}
            value={user.role === "ADMIN" ? "ADMIN" : user.role}
          >
            {user.role === "ADMIN" ? (
              <option value="ADMIN">{ROLE_LABELS.ADMIN}</option>
            ) : null}
            {editableRoleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor={`status-${user.id}`}>
            Đổi trạng thái
          </label>
          <select
            className="h-9 rounded-md border bg-card px-2 text-sm"
            disabled={isPending}
            id={`status-${user.id}`}
            onChange={(event) =>
              void updateStatus(event.target.value as AccountStatus)
            }
            value={
              user.accountStatus === "ACTIVE" ||
              user.accountStatus === "SUSPENDED"
                ? user.accountStatus
                : ""
            }
          >
            {user.accountStatus !== "ACTIVE" &&
            user.accountStatus !== "SUSPENDED" ? (
              <option value="">
                {ACCOUNT_STATUS_LABELS[user.accountStatus]}
              </option>
            ) : null}
            {editableAccountStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {isPending ? (
            <Button disabled size="sm" type="button" variant="ghost">
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              Đang lưu
            </Button>
          ) : null}
        </div>
      </td>
    </tr>
  );
}

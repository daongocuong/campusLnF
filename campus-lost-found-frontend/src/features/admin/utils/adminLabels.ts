import type { AccountStatus, Role } from "@/features/auth/types/auth.types";
import type { AuditAction } from "@/features/admin/types/admin.types";
import {
  ACCOUNT_STATUS_LABELS,
  AUDIT_ACTION_LABELS,
  ROLE_LABELS,
} from "@/constants/displayLabels";

export const roleOptions: Array<{ value: Role; label: string }> = [
  { value: "USER", label: ROLE_LABELS.USER },
  { value: "STAFF", label: ROLE_LABELS.STAFF },
  { value: "ADMIN", label: ROLE_LABELS.ADMIN },
];

export const editableRoleOptions: Array<{
  value: Exclude<Role, "ADMIN">;
  label: string;
}> = [
  { value: "USER", label: ROLE_LABELS.USER },
  { value: "STAFF", label: ROLE_LABELS.STAFF },
];

export const accountStatusOptions: Array<{
  value: AccountStatus;
  label: string;
}> = [
  { value: "PENDING_VERIFICATION", label: ACCOUNT_STATUS_LABELS.PENDING_VERIFICATION },
  { value: "ACTIVE", label: ACCOUNT_STATUS_LABELS.ACTIVE },
  { value: "SUSPENDED", label: ACCOUNT_STATUS_LABELS.SUSPENDED },
  { value: "DISABLED", label: ACCOUNT_STATUS_LABELS.DISABLED },
];

export const editableAccountStatusOptions: Array<{
  value: Extract<AccountStatus, "ACTIVE" | "SUSPENDED">;
  label: string;
}> = [
  { value: "ACTIVE", label: ACCOUNT_STATUS_LABELS.ACTIVE },
  { value: "SUSPENDED", label: ACCOUNT_STATUS_LABELS.SUSPENDED },
];

export const auditActionOptions: AuditAction[] = [
  "ITEM_HIDDEN",
  "ITEM_DELETED",
  "ITEM_RESTORED",
  "REPORT_IN_REVIEW",
  "REPORT_RESOLVED",
  "REPORT_REJECTED",
  "USER_SUSPENDED",
  "USER_ACTIVATED",
  "USER_ROLE_CHANGED",
];

export function getAuditActionOptionLabel(action: AuditAction) {
  return AUDIT_ACTION_LABELS[action] ?? action;
}

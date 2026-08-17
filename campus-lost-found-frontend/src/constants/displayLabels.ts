import type { AuditAction } from "@/features/admin/types/admin.types";
import type { AccountStatus, Role } from "@/features/auth/types/auth.types";
import type {
  ItemStatus,
  ModerationStatus,
  PostType,
} from "@/features/items/types/item.types";

export const POST_TYPE_LABELS: Record<PostType, string> = {
  LOST: "Đồ bị mất",
  FOUND: "Đồ nhặt được",
};

export const ITEM_STATUS_LABELS: Record<ItemStatus, string> = {
  ACTIVE: "Đang hoạt động",
  RESOLVED: "Đã giải quyết",
  EXPIRED: "Hết hạn",
  CLOSED: "Đã đóng",
  DELETED: "\u0110\u00e3 x\u00f3a",
};

export const MODERATION_STATUS_LABELS: Record<ModerationStatus, string> = {
  PENDING: "Chờ duyệt",
  VISIBLE: "Đang hiển thị",
  HIDDEN: "Đã ẩn",
};

export const ROLE_LABELS: Record<Role, string> = {
  USER: "Người dùng",
  STAFF: "Nhân viên",
  ADMIN: "Quản trị viên",
};

export const ACCOUNT_STATUS_LABELS: Record<AccountStatus, string> = {
  PENDING_VERIFICATION: "Chờ xác minh",
  ACTIVE: "Đang hoạt động",
  SUSPENDED: "Tạm khóa",
  DISABLED: "Đã vô hiệu hóa",
};

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  ITEM_DELETED: "X\u00f3a b\u00e0i \u0111\u0103ng",
  ITEM_HIDDEN: "Ẩn bài đăng",
  ITEM_RESTORED: "Khôi phục bài đăng",
  REPORT_IN_REVIEW: "Chuyển báo cáo sang đang xem xét",
  REPORT_RESOLVED: "Đánh dấu báo cáo đã xử lý",
  REPORT_REJECTED: "Từ chối báo cáo",
  USER_SUSPENDED: "Tạm khóa người dùng",
  USER_ACTIVATED: "Kích hoạt người dùng",
  USER_ROLE_CHANGED: "Thay đổi vai trò người dùng",
};

export function getAuditActionLabel(action: AuditAction) {
  return AUDIT_ACTION_LABELS[action] ?? action;
}

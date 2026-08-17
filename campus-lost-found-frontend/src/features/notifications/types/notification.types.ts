export type NotificationType =
  | "MATCH_FOUND"
  | "NEW_MESSAGE"
  | "ITEM_MODERATED"
  | "REPORT_STATUS_CHANGED"
  | "SYSTEM";

export type NotificationReferenceType =
  | "ITEM"
  | "CONVERSATION"
  | "REPORT"
  | "SYSTEM"
  | string;

export interface NotificationResponse {
  id: number;
  type: NotificationType;
  notificationType: NotificationType;
  title: string;
  content: string;
  message: string;
  referenceType: NotificationReferenceType | null;
  referenceId: number | null;
  dedupKey: string | null;
  read: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface UnreadNotificationCountResponse {
  unreadCount: number;
}

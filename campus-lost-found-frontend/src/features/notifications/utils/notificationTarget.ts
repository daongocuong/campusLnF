import type { NotificationResponse } from "@/features/notifications/types/notification.types";

export function getNotificationTarget(notification: NotificationResponse) {
  const referenceId = notification.referenceId;

  if (
    notification.notificationType === "NEW_MESSAGE" &&
    notification.referenceType === "CONVERSATION" &&
    referenceId
  ) {
    return `/messages/${referenceId}`;
  }

  if (
    (notification.notificationType === "MATCH_FOUND" ||
      notification.notificationType === "ITEM_MODERATED") &&
    notification.referenceType === "ITEM" &&
    referenceId
  ) {
    return `/items/${referenceId}`;
  }

  if (
    notification.notificationType === "REPORT_STATUS_CHANGED" &&
    notification.referenceType === "REPORT" &&
    referenceId
  ) {
    return `/reports?reportId=${referenceId}`;
  }

  if (notification.referenceType === "ITEM" && referenceId) {
    return `/items/${referenceId}`;
  }

  if (notification.referenceType === "CONVERSATION" && referenceId) {
    return `/messages/${referenceId}`;
  }

  if (notification.referenceType === "REPORT" && referenceId) {
    return `/reports?reportId=${referenceId}`;
  }

  return "/notifications";
}

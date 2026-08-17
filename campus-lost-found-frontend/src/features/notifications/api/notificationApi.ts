import { axiosClient, unwrapApiResponse } from "@/api/axiosClient";
import { endpoints } from "@/api/endpoints";
import type { PageResponse } from "@/types/api";
import type {
  NotificationResponse,
  UnreadNotificationCountResponse,
} from "@/features/notifications/types/notification.types";

interface NotificationPageParams {
  page?: number;
  size?: number;
}

export function getNotifications(params: NotificationPageParams = {}) {
  return unwrapApiResponse<PageResponse<NotificationResponse>>(
    axiosClient.get(endpoints.notifications.list, {
      params: {
        page: 0,
        size: 20,
        ...params,
      },
    }),
  );
}

export function getUnreadNotificationCount() {
  return unwrapApiResponse<UnreadNotificationCountResponse>(
    axiosClient.get(endpoints.notifications.unreadCount),
  );
}

export function markNotificationRead(id: number | string) {
  return unwrapApiResponse<NotificationResponse>(
    axiosClient.patch(endpoints.notifications.markRead(id)),
  );
}

export function markAllNotificationsRead() {
  return unwrapApiResponse<UnreadNotificationCountResponse>(
    axiosClient.patch(endpoints.notifications.markAllRead),
  );
}

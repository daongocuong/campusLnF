import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/features/notifications/api/notificationApi";
import type { NotificationResponse } from "@/features/notifications/types/notification.types";
import type { PageResponse } from "@/types/api";

type InfiniteNotificationsData = {
  pages: Array<PageResponse<NotificationResponse>>;
  pageParams: unknown[];
};

function setNotificationReadInCache(
  queryClient: ReturnType<typeof useQueryClient>,
  notificationId: number,
) {
  queryClient.setQueriesData<InfiniteNotificationsData>(
    { queryKey: ["notifications", "list"] },
    (oldData) => {
      if (!oldData) {
        return oldData;
      }

      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          content: page.content.map((notification) =>
            notification.id === notificationId
              ? {
                  ...notification,
                  read: true,
                  readAt: notification.readAt ?? new Date().toISOString(),
                }
              : notification,
          ),
        })),
      };
    },
  );
}

function setAllNotificationsReadInCache(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  queryClient.setQueriesData<InfiniteNotificationsData>(
    { queryKey: ["notifications", "list"] },
    (oldData) => {
      if (!oldData) {
        return oldData;
      }

      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          content: page.content.map((notification) => ({
            ...notification,
            read: true,
            readAt: notification.readAt ?? new Date().toISOString(),
          })),
        })),
      };
    },
  );
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: number) => markNotificationRead(notificationId),
    onMutate: async (notificationId) => {
      setNotificationReadInCache(queryClient, notificationId);
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["notifications", "list"] }),
        queryClient.invalidateQueries({
          queryKey: ["notifications", "unread-count"],
        }),
      ]);
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onMutate: async () => {
      setAllNotificationsReadInCache(queryClient);
      queryClient.setQueryData(["notifications", "unread-count"], {
        unreadCount: 0,
      });
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["notifications", "list"] }),
        queryClient.invalidateQueries({
          queryKey: ["notifications", "unread-count"],
        }),
      ]);
    },
  });
}

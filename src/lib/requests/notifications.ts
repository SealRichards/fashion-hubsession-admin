import { apiClient } from "@/lib/apiClient";
import type {
  ApiDataResponse,
  ApiResponse,
  BroadcastNotificationPayload,
  NotificationItem,
} from "@/types";

export const notificationRequests = {
  getMyNotifications: () =>
    apiClient.get<ApiDataResponse<NotificationItem[]>>(
      "/notifications/get-all-notifications",
      "Failed to fetch notifications",
    ),

  getAllAdminNotifications: () =>
    apiClient.get<ApiDataResponse<NotificationItem[]>>(
      "/notifications/admin/all-notifications",
      "Failed to fetch all notifications",
    ),

  markAllAsRead: () =>
    apiClient.post<ApiDataResponse<NotificationItem[]>, Record<string, never>>(
      "/notifications/mark-as-read",
      {},
      "Failed to mark notifications as read",
    ),

  markOneAsRead: (id: string) =>
    apiClient.post<ApiDataResponse<NotificationItem>, Record<string, never>>(
      `/notifications/mark-as-read/${id}`,
      {},
      "Failed to mark notification as read",
    ),

  broadcast: (payload: BroadcastNotificationPayload) =>
    apiClient.post<ApiDataResponse<NotificationItem[]>, BroadcastNotificationPayload>(
      "/notifications/admin/broadcast",
      payload,
      "Failed to broadcast notification",
    ),

  deleteNotification: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/notifications/delete-notification/${id}`,
      "Failed to delete notification",
    ),

  deleteAllNotifications: () =>
    apiClient.delete<ApiResponse>(
      "/notifications/delete-all-notifications",
      "Failed to clear notifications",
    ),
};


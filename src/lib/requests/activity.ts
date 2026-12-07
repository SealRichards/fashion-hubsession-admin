import { apiClient } from "@/lib/apiClient";
import type { ActivityLog, ApiDataResponse, ApiResponse } from "@/types";

export const activityRequests = {
  getAllActivities: () =>
    apiClient.get<ApiDataResponse<ActivityLog[]>>(
      "/activity/admin/all",
      "Failed to fetch activity logs",
    ),

  deleteActivity: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/activity/admin/delete/${id}`,
      "Failed to delete activity log",
    ),

  clearAllActivities: () =>
    apiClient.delete<ApiResponse>(
      "/activity/admin/clear",
      "Failed to clear activity logs",
    ),
};


import { apiClient } from "@/lib/apiClient";
import type { ActivityLog, ApiDataResponse } from "@/types";

export const activityRequests = {
  getAllActivities: () =>
    apiClient.get<ApiDataResponse<ActivityLog[]>>(
      "/activity/admin/all",
      "Failed to fetch activity logs",
    ),
};


import { apiClient } from "@/lib/apiClient";
import type { ApiDataResponse, Review } from "@/types";

export const reviewRequests = {
  getAllReviews: () =>
    apiClient.get<ApiDataResponse<Review[]>>(
      "/users/admin/get-all-reviews",
      "Failed to fetch reviews",
    ),
};


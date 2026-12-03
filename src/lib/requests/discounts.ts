import { apiClient } from "@/lib/apiClient";
import type { ApiDataResponse, ApiResponse, Discount, DiscountPayload } from "@/types";

export const discountRequests = {
  getAllDiscounts: () =>
    apiClient.get<ApiDataResponse<Discount[]>>(
      "/discounts/admin/all",
      "Failed to fetch discounts",
    ),

  createDiscount: (payload: DiscountPayload) =>
    apiClient.post<ApiDataResponse<Discount>, DiscountPayload>(
      "/discounts/create",
      payload,
      "Failed to create discount",
    ),

  updateDiscount: (id: string, payload: Partial<DiscountPayload>) =>
    apiClient.put<ApiDataResponse<Discount>, Partial<DiscountPayload>>(
      `/discounts/update/${id}`,
      payload,
      "Failed to update discount",
    ),

  deleteDiscount: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/discounts/delete/${id}`,
      "Failed to delete discount",
    ),
};


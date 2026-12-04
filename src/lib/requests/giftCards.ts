import { apiClient } from "@/lib/apiClient";
import type {
  ApiDataResponse,
  ApiResponse,
  GiftCard,
  UpdateGiftCardPayload,
} from "@/types";

export const giftCardRequests = {
  getAllGiftCards: () =>
    apiClient.get<ApiDataResponse<GiftCard[]>>(
      "/gift-cards/admin/all",
      "Failed to fetch gift cards",
    ),

  updateGiftCard: ({ id, ...body }: UpdateGiftCardPayload) =>
    apiClient.put<ApiDataResponse<GiftCard>, Omit<UpdateGiftCardPayload, "id">>(
      `/gift-cards/admin/update/${id}`,
      body,
      "Failed to update gift card",
    ),

  deleteGiftCard: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/gift-cards/admin/delete/${id}`,
      "Failed to delete gift card",
    ),
};


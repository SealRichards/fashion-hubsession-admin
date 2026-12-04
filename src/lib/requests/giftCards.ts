import { apiClient } from "@/lib/apiClient";
import type {
  ApiDataResponse,
  ApiResponse,
  CreateGiftCardTierPayload,
  GiftCard,
  GiftCardTier,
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

  getAllTiers: () =>
    apiClient.get<ApiDataResponse<GiftCardTier[]>>(
      "/gift-cards/admin/tiers",
      "Failed to fetch gift card amounts",
    ),

  createTier: (payload: CreateGiftCardTierPayload) =>
    apiClient.post<ApiDataResponse<GiftCardTier>, CreateGiftCardTierPayload>(
      "/gift-cards/admin/tiers",
      payload,
      "Failed to create gift card amount",
    ),

  deleteTier: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/gift-cards/admin/tiers/${id}`,
      "Failed to delete gift card amount",
    ),
};


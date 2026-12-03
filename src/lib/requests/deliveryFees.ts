import { apiClient } from "@/lib/apiClient";
import type {
  ApiDataResponse,
  ApiResponse,
  DeliveryFeePayload,
  DeliveryFeeZone,
} from "@/types";

export const deliveryFeeRequests = {
  getAllZones: () =>
    apiClient.get<ApiDataResponse<DeliveryFeeZone[]>>(
      "/delivery-fees",
      "Failed to fetch shipping zones",
    ),

  createZone: (payload: DeliveryFeePayload) =>
    apiClient.post<ApiDataResponse<DeliveryFeeZone>, DeliveryFeePayload>(
      "/delivery-fees/admin/create",
      payload,
      "Failed to create shipping zone",
    ),

  updateZone: (id: string, payload: Partial<DeliveryFeePayload>) =>
    apiClient.put<ApiDataResponse<DeliveryFeeZone>, Partial<DeliveryFeePayload>>(
      `/delivery-fees/admin/update/${id}`,
      payload,
      "Failed to update shipping zone",
    ),

  deleteZone: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/delivery-fees/admin/delete/${id}`,
      "Failed to delete shipping zone",
    ),
};


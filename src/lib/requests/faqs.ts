import { apiClient } from "@/lib/apiClient";
import type { ApiDataResponse, ApiResponse, FaqItem, FaqPayload } from "@/types";

export const faqRequests = {
  getAllFaqs: () =>
    apiClient.get<ApiDataResponse<FaqItem[]>>(
      "/faqs/admin/all",
      "Failed to fetch FAQs",
    ),

  createFaq: (payload: FaqPayload) =>
    apiClient.post<ApiDataResponse<FaqItem>, FaqPayload>(
      "/faqs/admin/create",
      payload,
      "Failed to create FAQ",
    ),

  updateFaq: (id: string, payload: Partial<FaqPayload>) =>
    apiClient.put<ApiDataResponse<FaqItem>, Partial<FaqPayload>>(
      `/faqs/admin/update/${id}`,
      payload,
      "Failed to update FAQ",
    ),

  deleteFaq: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/faqs/admin/delete/${id}`,
      "Failed to delete FAQ",
    ),
};


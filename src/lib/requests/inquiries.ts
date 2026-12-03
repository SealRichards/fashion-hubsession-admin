import { apiClient } from "@/lib/apiClient";
import type {
  ApiDataResponse,
  ApiResponse,
  Inquiry,
  UpdateInquiryPayload,
} from "@/types";

export const inquiryRequests = {
  getAllInquiries: () =>
    apiClient.get<ApiDataResponse<Inquiry[]>>(
      "/inquiries/admin/all",
      "Failed to fetch inquiries",
    ),

  updateInquiry: ({ id, ...body }: UpdateInquiryPayload) =>
    apiClient.put<ApiDataResponse<Inquiry>, Omit<UpdateInquiryPayload, "id">>(
      `/inquiries/admin/update/${id}`,
      body,
      "Failed to update inquiry",
    ),

  deleteInquiry: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/inquiries/admin/delete/${id}`,
      "Failed to delete inquiry",
    ),
};


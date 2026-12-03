import { apiClient } from "@/lib/apiClient";
import type { ApiDataResponse, ApiResponse, Category, CategoryPayload } from "@/types";

export const categoryRequests = {
  getAllCategories: () =>
    apiClient.get<ApiDataResponse<Category[]>>(
      "/categories/get-all-categories",
      "Failed to fetch categories",
    ),

  createCategory: (payload: CategoryPayload) =>
    apiClient.post<ApiDataResponse<Category>, CategoryPayload>(
      "/categories/create",
      payload,
      "Failed to create category",
    ),

  updateCategory: (id: string, payload: Partial<CategoryPayload>) =>
    apiClient.put<ApiDataResponse<Category>, Partial<CategoryPayload>>(
      `/categories/update/${id}`,
      payload,
      "Failed to update category",
    ),

  deleteCategory: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/categories/delete/${id}`,
      "Failed to delete category",
    ),
};


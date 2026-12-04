import { apiClient } from "@/lib/apiClient";
import type {
  ApiDataResponse,
  ApiResponse,
  Category,
  CategoryPayload,
  Collection,
  CollectionPayload,
  ProductTypeItem,
  ProductTypePayload,
} from "@/types";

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

  getAllCollections: () =>
    apiClient.get<ApiDataResponse<Collection[]>>(
      "/collections/admin/all",
      "Failed to fetch collections",
    ),

  createCollection: (payload: CollectionPayload) =>
    apiClient.post<ApiDataResponse<Collection>, CollectionPayload>(
      "/collections/admin/create",
      payload,
      "Failed to create collection",
    ),

  deleteCollection: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/collections/admin/delete/${id}`,
      "Failed to delete collection",
    ),

  getAllProductTypes: () =>
    apiClient.get<ApiDataResponse<ProductTypeItem[]>>(
      "/product-types/admin/all",
      "Failed to fetch product types",
    ),

  createProductType: (payload: ProductTypePayload) =>
    apiClient.post<ApiDataResponse<ProductTypeItem>, ProductTypePayload>(
      "/product-types/admin/create",
      payload,
      "Failed to create product type",
    ),

  deleteProductType: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/product-types/admin/delete/${id}`,
      "Failed to delete product type",
    ),
};


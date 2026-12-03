import { apiClient } from "@/lib/apiClient";
import type { ApiDataResponse, ApiResponse, Product } from "@/types";

export const productRequests = {
  getAllAdminProducts: (productType?: string) => {
    const qs = productType && productType !== "all" ? `?productType=${productType}` : "";
    return apiClient.get<ApiDataResponse<Product[]>>(
      `/products/admin/all-products${qs}`,
      "Failed to fetch products",
    );
  },

  getProductById: (id: string) =>
    apiClient.get<ApiDataResponse<Product>>(
      `/products/get-product/${id}`,
      "Failed to fetch product details",
    ),

  createProduct: (formData: FormData) =>
    apiClient.post<ApiDataResponse<Product>, FormData>(
      "/products/create/product",
      formData,
      "Failed to create product",
    ),

  updateProduct: (id: string, formData: FormData) =>
    apiClient.put<ApiDataResponse<Product>, FormData>(
      `/products/update/product/${id}`,
      formData,
      "Failed to update product",
    ),

  deleteProduct: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/products/delete/product/${id}`,
      "Failed to delete product",
    ),
};


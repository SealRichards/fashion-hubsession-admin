import { apiClient } from "@/lib/apiClient";
import type { ApiDataResponse, Order, UpdateOrderStatusPayload } from "@/types";

export const orderRequests = {
  getAllOrders: () =>
    apiClient.get<ApiDataResponse<Order[]>>(
      "/order/admin/all-orders",
      "Failed to fetch orders",
    ),

  getOrderById: (id: string) =>
    apiClient.get<ApiDataResponse<Order>>(
      `/order/get-order/${id}`,
      "Failed to fetch order details",
    ),

  updateOrderStatus: ({ id, ...body }: UpdateOrderStatusPayload) =>
    apiClient.put<ApiDataResponse<Order>, Omit<UpdateOrderStatusPayload, "id">>(
      `/order/admin/update-order-status/${id}`,
      body,
      "Failed to update order status",
    ),
};


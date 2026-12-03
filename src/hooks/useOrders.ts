"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderRequests } from "@/lib/requests";
import { toast } from "sonner";
import type { UpdateOrderStatusPayload } from "@/types";

export const ORDERS_QUERY_KEY = ["admin-orders"] as const;

export const useAdminOrders = () =>
  useQuery({
    queryKey: ORDERS_QUERY_KEY,
    queryFn: async () => {
      const res = await orderRequests.getAllOrders();
      return res.data;
    },
  });

export const useOrderDetail = (id: string) =>
  useQuery({
    queryKey: ["admin-order", id],
    queryFn: async () => {
      const res = await orderRequests.getOrderById(id);
      return res.data;
    },
    enabled: Boolean(id),
  });

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateOrderStatusPayload) =>
      orderRequests.updateOrderStatus(payload),
    onSuccess: (res, vars) => {
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["admin-order", vars.id] });
      toast.success(res.message || "Order updated successfully");
    },
  });
};


"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { customerRequests } from "@/lib/requests";
import { toast } from "sonner";
import type { UpdateCustomerRolePayload } from "@/types";

export const CUSTOMERS_QUERY_KEY = ["admin-customers"] as const;

export const useAdminCustomers = () =>
  useQuery({
    queryKey: CUSTOMERS_QUERY_KEY,
    queryFn: async () => {
      const res = await customerRequests.getAllCustomers();
      return res.data;
    },
  });

export const useUpdateCustomerRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateCustomerRolePayload) =>
      customerRequests.updateCustomerRole(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: CUSTOMERS_QUERY_KEY });
      toast.success(res.message || "Customer role updated");
    },
  });
};


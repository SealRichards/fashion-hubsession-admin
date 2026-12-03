"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productRequests } from "@/lib/requests";
import { toast } from "sonner";

export const PRODUCTS_QUERY_KEY = ["admin-products"] as const;

export const useAdminProducts = (productType?: string) =>
  useQuery({
    queryKey: [...PRODUCTS_QUERY_KEY, productType || "all"],
    queryFn: async () => {
      const res = await productRequests.getAllAdminProducts(productType);
      return res.data;
    },
  });

export const useProductDetail = (id: string) =>
  useQuery({
    queryKey: ["admin-product", id],
    queryFn: async () => {
      const res = await productRequests.getProductById(id);
      return res.data;
    },
    enabled: Boolean(id),
  });

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => productRequests.createProduct(formData),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      toast.success(res.message || "Product created successfully");
    },
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      productRequests.updateProduct(id, formData),
    onSuccess: (res, vars) => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["admin-product", vars.id] });
      toast.success(res.message || "Product updated successfully");
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productRequests.deleteProduct(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      toast.success(res.message || "Product deleted");
    },
  });
};


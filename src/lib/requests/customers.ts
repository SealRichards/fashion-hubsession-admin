import { apiClient } from "@/lib/apiClient";
import type { ApiDataResponse, Customer, UpdateCustomerRolePayload } from "@/types";

export const customerRequests = {
  getAllCustomers: () =>
    apiClient.get<ApiDataResponse<Customer[]>>(
      "/users/admin/all-users",
      "Failed to fetch customers",
    ),

  updateCustomerRole: ({ id, role }: UpdateCustomerRolePayload) =>
    apiClient.put<ApiDataResponse<Customer>, { role: "user" | "admin" }>(
      `/users/admin/update-user-role/${id}`,
      { role },
      "Failed to update customer role",
    ),
};


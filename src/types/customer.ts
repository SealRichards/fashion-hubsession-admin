import type { AdminUser } from "./auth";
import type { Order } from "./order";

export type Customer = AdminUser & {
  orders?: Order[];
  orderCount: number;
  wishlistCount: number;
};

export type UpdateCustomerRolePayload = {
  id: string;
  role: "user" | "admin";
};


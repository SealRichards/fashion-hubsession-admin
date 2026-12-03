import type { MongoEntity } from "./common";
import type { Product } from "./product";

export type Discount = MongoEntity & {
  discountCode: string;
  discountPercentage: number;
  products: Product[] | string[];
  expiryDate: string;
  isActive: boolean;
};

export type DiscountPayload = {
  discountCode: string;
  discountPercentage: number;
  products?: string[];
  expiryDate: string;
  isActive?: boolean;
};


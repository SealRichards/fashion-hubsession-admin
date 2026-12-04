import type { MongoEntity } from "./common";
import type { Category } from "./category";
import type { Discount } from "./discount";

export type ProductType = string;

export type Product = MongoEntity & {
  productName: string;
  slug: string;
  sku: string;
  productType: ProductType;
  collectionName: string;
  collectionRef?: string;
  availabilityStatus?: "in_store" | "pre_order";
  material: string;
  description: string;
  careInstructions: string;
  dimensions: string;
  price: number;
  compareAtPrice: number | null;
  categories: Category[] | string[];
  subcategoryId?: string | null;
  discounts?: Discount | string | null;
  quantity: number;
  color: string[];
  size: string[];
  shipping: boolean;
  isHandcrafted: boolean;
  isNewArrival: boolean;
  isBestseller: boolean;
  sold: number;
  attachments: string[];
  isFeatured: boolean;
  isActive: boolean;
};

export type ProductQueryParams = {
  productType?: string;
  search?: string;
  category?: string;
  material?: string;
};


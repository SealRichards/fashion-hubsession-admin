import type { MongoEntity } from "./common";

export type FaqCategory =
  | "Orders & Payment"
  | "Shipping & Delivery"
  | "Product Care"
  | "Returns & Exchanges"
  | "Custom Orders"
  | "General";

export type FaqItem = MongoEntity & {
  question: string;
  answer: string;
  category: FaqCategory;
  order: number;
  isActive: boolean;
};

export type FaqPayload = {
  question: string;
  answer: string;
  category: FaqCategory;
  order?: number;
  isActive?: boolean;
};


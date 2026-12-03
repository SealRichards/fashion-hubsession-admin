import type { MongoEntity } from "./common";

export type CategoryType = "bags" | "shoes_accessories" | "general";

export type Subcategory = {
  _id?: string;
  subcategoryName: string;
  slug?: string;
};

export type Category = MongoEntity & {
  categoryName: string;
  slug: string;
  description: string;
  image: string;
  categoryType: CategoryType;
  subcategories: Subcategory[];
};

export type CategoryPayload = {
  categoryName: string;
  slug?: string;
  description?: string;
  image?: string;
  categoryType: CategoryType;
  subcategories?: Subcategory[];
};


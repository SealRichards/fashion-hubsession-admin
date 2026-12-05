import type { MongoEntity } from "./common";

export type CategoryType = string;

export type Collection = MongoEntity & {
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
};

export type CollectionPayload = {
  name: string;
  description?: string;
  isActive?: boolean;
};

export type ProductTypeItem = MongoEntity & {
  name: string;
  slug: string;
  isActive: boolean;
};

export type ProductTypePayload = {
  name: string;
  isActive?: boolean;
};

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
  collectionRef?: string;
  collectionName?: string;
  subcategories: Subcategory[];
};

export type CategoryPayload = {
  categoryName: string;
  slug?: string;
  description?: string;
  image?: string;
  categoryType?: CategoryType;
  collectionId?: string;
  collectionName?: string;
  subcategories?: Subcategory[];
};


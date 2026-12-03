import type { MongoEntity } from "./common";

export type Review = MongoEntity & {
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email?: string;
    avatar?: { url?: string };
  };
  product: {
    _id: string;
    productName: string;
    productType: string;
    attachments: string[];
    price: number;
  };
  review: string;
  rating: number;
};


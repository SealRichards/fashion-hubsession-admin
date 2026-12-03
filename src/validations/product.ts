import { z } from "zod";

export const productFormSchema = z.object({
  productName: z.string().min(2, "Product name is required"),
  sku: z.string().optional().default(""),
  productType: z.enum([
    "bags",
    "shoes",
    "belts",
    "wallets",
    "purses",
    "accessories",
  ]),
  collectionName: z.string().optional().default(""),
  material: z.string().optional().default(""),
  description: z.string().min(10, "Description must be at least 10 characters"),
  careInstructions: z.string().optional().default(""),
  dimensions: z.string().optional().default(""),
  price: z.coerce.number().min(0, "Price must be zero or greater"),
  compareAtPrice: z.coerce.number().min(0).optional().nullable(),
  quantity: z.coerce.number().int().min(0, "Quantity cannot be negative"),
  colors: z.string().optional().default(""),
  sizes: z.string().optional().default(""),
  categories: z.string().optional().default(""),
  isHandcrafted: z.boolean().default(true),
  isNewArrival: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;


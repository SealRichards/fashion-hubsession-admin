import { z } from "zod";

export const categorySchema = z.object({
  categoryName: z.string().min(2, "Category name is required"),
  collectionId: z.string().min(1, "Collection is required"),
  categoryType: z.string().optional().default(""),
  description: z.string().optional().default(""),
  subcategories: z
    .array(z.object({ subcategoryName: z.string().min(1) }))
    .optional()
    .default([]),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

export const discountSchema = z.object({
  discountCode: z.string().min(2, "Discount code is required"),
  discountPercentage: z.coerce.number().min(1).max(100),
  expiryDate: z.string().min(4, "Expiry date is required"),
  isActive: z.boolean().default(true),
});

export type DiscountFormValues = z.infer<typeof discountSchema>;

export const faqSchema = z.object({
  question: z.string().min(5, "Question is required"),
  answer: z.string().min(5, "Answer is required"),
  category: z.enum([
    "Orders & Payment",
    "Shipping & Delivery",
    "Product Care",
    "Returns & Exchanges",
    "Custom Orders",
    "General",
  ]),
  order: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export type FaqFormValues = z.infer<typeof faqSchema>;

export const newsletterTemplateSchema = z.object({
  name: z.string().min(2, "Template name is required"),
  subject: z.string().min(3, "Subject is required"),
  previewText: z.string().optional().default(""),
  category: z.enum([
    "new_arrivals",
    "collection",
    "sale",
    "lookbook",
    "general",
  ]),
  htmlContent: z.string().min(10, "Email HTML content is required"),
});

export type NewsletterTemplateFormValues = z.infer<typeof newsletterTemplateSchema>;


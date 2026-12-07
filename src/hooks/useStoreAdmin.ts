"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  activityRequests,
  blogRequests,
  categoryRequests,
  deliveryFeeRequests,
  discountRequests,
  faqRequests,
  giftCardRequests,
  inquiryRequests,
  newsletterRequests,
  notificationRequests,
  paymentRequests,
  reviewRequests,
} from "@/lib/requests";
import { toast } from "sonner";
import type {
  BroadcastNotificationPayload,
  BlogPayload,
  CategoryPayload,
  CollectionPayload,
  CreateGiftCardTierPayload,
  DeliveryFeePayload,
  DiscountPayload,
  FaqPayload,
  NewsletterTemplatePayload,
  ProductTypePayload,
  UpdateGiftCardPayload,
  UpdateInquiryPayload,
} from "@/types";

// Categories
export const useCategories = () =>
  useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => (await categoryRequests.getAllCategories()).data,
  });

export const useCreateCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CategoryPayload) => categoryRequests.createCategory(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      toast.success("Category created");
    },
  });
};

export const useUpdateCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CategoryPayload> }) =>
      categoryRequests.updateCategory(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      toast.success("Category updated");
    },
  });
};

export const useDeleteCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoryRequests.deleteCategory(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      toast.success("Category deleted");
    },
  });
};

// Collections
export const useCollections = () =>
  useQuery({
    queryKey: ["admin-collections"],
    queryFn: async () => (await categoryRequests.getAllCollections()).data,
  });

export const useCreateCollection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CollectionPayload) => categoryRequests.createCollection(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-collections"] });
      toast.success("Collection created");
    },
  });
};

export const useDeleteCollection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoryRequests.deleteCollection(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-collections"] });
      toast.success("Collection deleted");
    },
  });
};

// Product Types
export const useProductTypes = () =>
  useQuery({
    queryKey: ["admin-product-types"],
    queryFn: async () => (await categoryRequests.getAllProductTypes()).data,
  });

export const useCreateProductType = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProductTypePayload) =>
      categoryRequests.createProductType(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-product-types"] });
      toast.success("Product type created");
    },
  });
};

export const useDeleteProductType = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoryRequests.deleteProductType(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-product-types"] });
      toast.success("Product type deleted");
    },
  });
};

// Shipping / Delivery Fees
export const useDeliveryZones = () =>
  useQuery({
    queryKey: ["admin-delivery-zones"],
    queryFn: async () => (await deliveryFeeRequests.getAllZones()).data,
  });

export const useCreateDeliveryZone = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: DeliveryFeePayload) => deliveryFeeRequests.createZone(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-delivery-zones"] });
      toast.success("Shipping zone created");
    },
  });
};

export const useUpdateDeliveryZone = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<DeliveryFeePayload> }) =>
      deliveryFeeRequests.updateZone(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-delivery-zones"] });
      toast.success("Shipping zone updated");
    },
  });
};

export const useDeleteDeliveryZone = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deliveryFeeRequests.deleteZone(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-delivery-zones"] });
      toast.success("Shipping zone deleted");
    },
  });
};

// Discounts
export const useDiscounts = () =>
  useQuery({
    queryKey: ["admin-discounts"],
    queryFn: async () => (await discountRequests.getAllDiscounts()).data,
  });

export const useCreateDiscount = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: DiscountPayload) => discountRequests.createDiscount(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-discounts"] });
      toast.success("Discount created");
    },
  });
};

export const useDeleteDiscount = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => discountRequests.deleteDiscount(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-discounts"] });
      toast.success("Discount deleted");
    },
  });
};

// Reviews
export const useAdminReviews = () =>
  useQuery({
    queryKey: ["admin-reviews"],
    queryFn: async () => (await reviewRequests.getAllReviews()).data,
  });

// Inquiries
export const useInquiries = () =>
  useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: async () => (await inquiryRequests.getAllInquiries()).data,
  });

export const useUpdateInquiry = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateInquiryPayload) => inquiryRequests.updateInquiry(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-inquiries"] });
      toast.success("Inquiry updated");
    },
  });
};

export const useDeleteInquiry = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => inquiryRequests.deleteInquiry(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-inquiries"] });
      toast.success("Inquiry deleted");
    },
  });
};

// FAQs
export const useFaqs = () =>
  useQuery({
    queryKey: ["admin-faqs"],
    queryFn: async () => (await faqRequests.getAllFaqs()).data,
  });

export const useCreateFaq = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: FaqPayload) => faqRequests.createFaq(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-faqs"] });
      toast.success("FAQ created");
    },
  });
};

export const useDeleteFaq = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => faqRequests.deleteFaq(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-faqs"] });
      toast.success("FAQ deleted");
    },
  });
};

// Newsletter
export const useNewsletterSubscribers = () =>
  useQuery({
    queryKey: ["admin-newsletter-subscribers"],
    queryFn: async () => (await newsletterRequests.getSubscribers()).data,
  });

export const useNewsletterTemplates = () =>
  useQuery({
    queryKey: ["admin-newsletter-templates"],
    queryFn: async () => (await newsletterRequests.getTemplates()).data,
  });

export const useCreateNewsletterTemplate = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: NewsletterTemplatePayload) =>
      newsletterRequests.createTemplate(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-newsletter-templates"] });
      toast.success("Newsletter template created");
    },
  });
};

export const useSendNewsletterTemplate = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, testEmail }: { id: string; testEmail?: string }) =>
      newsletterRequests.sendTemplate(id, testEmail),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["admin-newsletter-templates"] });
      toast.success(res.message || "Newsletter sent");
    },
  });
};

export const useDeleteNewsletterSubscriber = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => newsletterRequests.deleteSubscriber(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-newsletter-subscribers"] });
      toast.success("Subscriber removed");
    },
  });
};

// Notifications
export const useNotifications = () =>
  useQuery({
    queryKey: ["admin-notifications"],
    queryFn: async () => (await notificationRequests.getMyNotifications()).data,
  });

export const useAllAdminNotifications = () =>
  useQuery({
    queryKey: ["admin-all-notifications"],
    queryFn: async () => (await notificationRequests.getAllAdminNotifications()).data,
  });

export const useMarkAllNotificationsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationRequests.markAllAsRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-notifications"] });
      toast.success("Notifications marked as read");
    },
  });
};

export const useBroadcastNotification = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BroadcastNotificationPayload) =>
      notificationRequests.broadcast(payload),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["admin-all-notifications"] });
      toast.success(res.message || "Notification broadcasted");
    },
  });
};

export const useDeleteNotification = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationRequests.deleteNotification(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-notifications"] });
      toast.success("Notification deleted");
    },
  });
};

export const useDeleteAllNotifications = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationRequests.deleteAllNotifications(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-notifications"] });
      toast.success("All notifications cleared");
    },
  });
};

// Activity Logs
export const useActivityLogs = () =>
  useQuery({
    queryKey: ["admin-activities"],
    queryFn: async () => (await activityRequests.getAllActivities()).data,
  });

export const useDeleteActivityLog = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => activityRequests.deleteActivity(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-activities"] });
      toast.success("Activity log deleted");
    },
  });
};

export const useClearActivityLogs = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => activityRequests.clearAllActivities(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-activities"] });
      toast.success("All activity logs cleared");
    },
  });
};

// Payment Config
export const usePaymentConfig = () =>
  useQuery({
    queryKey: ["admin-payment-config"],
    queryFn: async () => (await paymentRequests.getConfig()).data,
  });

// Gift Cards
export const useGiftCards = () =>
  useQuery({
    queryKey: ["admin-gift-cards"],
    queryFn: async () => (await giftCardRequests.getAllGiftCards()).data,
  });

export const useUpdateGiftCard = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateGiftCardPayload) =>
      giftCardRequests.updateGiftCard(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-gift-cards"] });
      toast.success("Gift card updated");
    },
  });
};

export const useDeleteGiftCard = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => giftCardRequests.deleteGiftCard(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-gift-cards"] });
      toast.success("Gift card deleted");
    },
  });
};

export const useGiftCardTiers = () =>
  useQuery({
    queryKey: ["admin-gift-card-tiers"],
    queryFn: async () => (await giftCardRequests.getAllTiers()).data,
  });

export const useCreateGiftCardTier = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateGiftCardTierPayload) => giftCardRequests.createTier(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-gift-card-tiers"] });
      toast.success("Gift card amount added");
    },
  });
};

export const useDeleteGiftCardTier = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => giftCardRequests.deleteTier(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-gift-card-tiers"] });
      toast.success("Gift card amount removed");
    },
  });
};

// Blogs
export const useAdminBlogs = () =>
  useQuery({
    queryKey: ["admin-blogs"],
    queryFn: async () => (await blogRequests.getAllAdmin()).data,
  });

export const useCreateBlog = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BlogPayload) => blogRequests.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-blogs"] });
      toast.success("Blog post published");
    },
  });
};

export const useUpdateBlog = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: string; payload: BlogPayload }) =>
      blogRequests.update(args),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-blogs"] });
      toast.success("Blog post updated");
    },
  });
};

export const useDeleteBlog = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => blogRequests.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-blogs"] });
      toast.success("Blog post deleted");
    },
  });
};


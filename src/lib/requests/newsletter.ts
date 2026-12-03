import { apiClient } from "@/lib/apiClient";
import type {
  ApiDataResponse,
  ApiResponse,
  NewsletterSubscriber,
  NewsletterTemplate,
  NewsletterTemplatePayload,
} from "@/types";

export const newsletterRequests = {
  getSubscribers: () =>
    apiClient.get<ApiDataResponse<NewsletterSubscriber[]>>(
      "/newsletter/admin/subscribers",
      "Failed to fetch subscribers",
    ),

  addSubscriber: (payload: { email: string; name?: string }) =>
    apiClient.post<ApiDataResponse<NewsletterSubscriber>, { email: string; name?: string }>(
      "/newsletter/admin/subscribers",
      payload,
      "Failed to add subscriber",
    ),

  deleteSubscriber: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/newsletter/admin/subscribers/${id}`,
      "Failed to delete subscriber",
    ),

  getTemplates: () =>
    apiClient.get<ApiDataResponse<NewsletterTemplate[]>>(
      "/newsletter/admin/templates",
      "Failed to fetch newsletter templates",
    ),

  createTemplate: (payload: NewsletterTemplatePayload) =>
    apiClient.post<ApiDataResponse<NewsletterTemplate>, NewsletterTemplatePayload>(
      "/newsletter/admin/templates",
      payload,
      "Failed to create newsletter template",
    ),

  deleteTemplate: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/newsletter/admin/templates/${id}`,
      "Failed to delete newsletter template",
    ),

  sendTemplate: (id: string, testEmail?: string) =>
    apiClient.post<ApiDataResponse<NewsletterTemplate>, { testEmail?: string }>(
      `/newsletter/admin/templates/${id}/send`,
      testEmail ? { testEmail } : {},
      "Failed to send newsletter campaign",
    ),
};


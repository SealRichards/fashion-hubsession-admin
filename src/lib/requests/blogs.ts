import { apiClient } from "@/lib/apiClient";
import type { ApiDataResponse, ApiResponse, BlogPayload, BlogPost } from "@/types";

const toBlogFormData = (payload: BlogPayload) => {
  const fd = new FormData();
  fd.append("title", payload.title);
  if (payload.slug) fd.append("slug", payload.slug);
  fd.append("excerpt", payload.excerpt);
  fd.append("content", payload.content);
  if (payload.category) fd.append("category", payload.category);
  if (payload.authorName) fd.append("authorName", payload.authorName);
  if (payload.authorRole) fd.append("authorRole", payload.authorRole);
  if (payload.readTime) fd.append("readTime", payload.readTime);
  if (payload.tags !== undefined) fd.append("tags", payload.tags);
  fd.append("published", String(payload.published ?? true));
  fd.append("featured", String(payload.featured ?? false));
  if (payload.coverFile) {
    fd.append("coverImage", payload.coverFile);
  } else if (payload.coverImage !== undefined) {
    fd.append("coverImage", payload.coverImage);
  }
  return fd;
};

export const blogRequests = {
  getAllAdmin: () =>
    apiClient.get<ApiDataResponse<BlogPost[]>>(
      "/blogs/admin/all",
      "Failed to load blog posts",
    ),

  create: (payload: BlogPayload) =>
    apiClient.post<ApiDataResponse<BlogPost>, FormData>(
      "/blogs",
      toBlogFormData(payload),
      "Failed to create blog post",
      { headers: { "Content-Type": "multipart/form-data" } },
    ),

  update: ({ id, payload }: { id: string; payload: BlogPayload }) =>
    apiClient.put<ApiDataResponse<BlogPost>, FormData>(
      `/blogs/${id}`,
      toBlogFormData(payload),
      "Failed to update blog post",
      { headers: { "Content-Type": "multipart/form-data" } },
    ),

  remove: (id: string) =>
    apiClient.delete<ApiResponse>(
      `/blogs/${id}`,
      "Failed to delete blog post",
    ),
};


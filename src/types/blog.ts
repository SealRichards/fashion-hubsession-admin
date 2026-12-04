import type { MongoEntity } from "./common";

export type BlogPost = MongoEntity & {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage: string;
  authorName: string;
  authorRole: string;
  readTime: string;
  tags: string[];
  published: boolean;
  featured: boolean;
  publishedAt: string;
};

export type BlogPayload = {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  category?: string;
  coverImage?: string;
  coverFile?: File | null;
  authorName?: string;
  authorRole?: string;
  readTime?: string;
  tags?: string;
  published?: boolean;
  featured?: boolean;
};


import type { MongoEntity } from "./common";

export type SubscriberStatus = "subscribed" | "unsubscribed";

export type NewsletterSubscriber = MongoEntity & {
  email: string;
  name: string;
  source: "popup" | "footer" | "checkout" | "admin" | "other";
  status: SubscriberStatus;
  subscribedAt: string;
  unsubscribedAt?: string;
};

export type NewsletterCategory =
  | "new_arrivals"
  | "collection"
  | "sale"
  | "lookbook"
  | "general";

export type NewsletterTemplate = MongoEntity & {
  name: string;
  subject: string;
  previewText: string;
  category: NewsletterCategory;
  htmlContent: string;
  status: "draft" | "sent";
  sentCount: number;
  lastSentAt?: string;
};

export type NewsletterTemplatePayload = {
  name: string;
  subject: string;
  previewText?: string;
  category: NewsletterCategory;
  htmlContent: string;
};


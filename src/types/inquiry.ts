import type { MongoEntity } from "./common";

export type InquiryType =
  | "general"
  | "custom_order"
  | "wholesale"
  | "order_support"
  | "styling"
  | "other";

export type InquiryStatus =
  | "pending"
  | "reviewed"
  | "contacted"
  | "resolved"
  | "archived";

export type Inquiry = MongoEntity & {
  fullName: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  inquiryType: InquiryType;
  subject: string;
  message: string;
  status: InquiryStatus;
  adminNotes: string;
};

export type UpdateInquiryPayload = {
  id: string;
  status?: InquiryStatus;
  adminNotes?: string;
};


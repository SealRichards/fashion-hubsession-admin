import type { MongoEntity } from "./common";

export type GiftCardStatus =
  | "pending"
  | "active"
  | "redeemed"
  | "expired"
  | "cancelled";

export type GiftCard = MongoEntity & {
  code: string;
  amount: number;
  balance: number;
  currency: string;
  cardType: "digital" | "physical";
  recipientName: string;
  recipientEmail: string;
  senderName: string;
  senderEmail: string;
  message: string;
  deliveryDate: string;
  status: GiftCardStatus;
  paymentMethod: "paystack" | "whatsapp" | "manual";
  paymentStatus: "pending" | "completed";
  paystackReference?: string;
};

export type UpdateGiftCardPayload = {
  id: string;
  status?: GiftCardStatus;
  paymentStatus?: "pending" | "completed";
  balance?: number;
};

export type GiftCardTier = MongoEntity & {
  amount: number;
  label: string;
  isActive: boolean;
};

export type CreateGiftCardTierPayload = {
  amount: number;
  label?: string;
  isActive?: boolean;
};


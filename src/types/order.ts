import type { MongoEntity } from "./common";
import type { ProductType } from "./product";

export type OrderStatus =
  | "Processing"
  | "Payment Confirmed"
  | "Handcrafting"
  | "On the way"
  | "Delivered"
  | "Cancelled";

export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";
export type PaymentMethod =
  | "paystack"
  | "gift_card"
  | "gift_card_and_paystack"
  | "whatsapp"
  | "bank_transfer"
  | "manual";
export type OrderChannel = "online" | "whatsapp";

export type OrderItem = {
  _id: string;
  productName: string;
  productType: ProductType;
  material?: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  attachments?: string[];
};

export type OrderUserSummary = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
};

export type Order = MongoEntity & {
  products: OrderItem[];
  orderChannel: OrderChannel;
  transaction_id?: unknown;
  transactionRef?: string;
  paystackReference?: string;
  paystackAccessCode?: string;
  paystackAuthorizationUrl?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  currency: string;
  subtotal: number;
  deliveryFee: number;
  discountCode: string;
  discountAmount: number;
  giftCardCode?: string;
  giftCardAmount?: number;
  amount: number;
  paidAmount: number;
  customerName: string;
  email: string;
  phone?: string;
  whatsappNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  additionalInfo?: string;
  trackingNumber?: string;
  status: OrderStatus;
  user: OrderUserSummary | string;
};

export type UpdateOrderStatusPayload = {
  id: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  trackingNumber?: string;
  refund?: boolean;
  cancelReason?: string;
};


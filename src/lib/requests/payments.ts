import { apiClient } from "@/lib/apiClient";
import type { ApiDataResponse } from "@/types";

export type PaymentConfig = {
  provider: "paystack";
  publicKey: string;
  currency: string;
  whatsappNumber: string;
  isConfigured: boolean;
};

export const paymentRequests = {
  getConfig: () =>
    apiClient.get<ApiDataResponse<PaymentConfig>>(
      "/payment/config",
      "Failed to fetch payment gateway config",
    ),

  verifyPaystack: (reference: string) =>
    apiClient.get<ApiDataResponse<unknown>>(
      `/payment/paystack/verify/${encodeURIComponent(reference)}`,
      "Failed to verify Paystack transaction",
    ),
};


import { apiClient } from "@/lib/apiClient";
import type {
  AdminLoginPayload,
  AdminUser,
  ApiDataResponse,
  ApiResponse,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  UpdateProfilePayload,
  VerifyAdminOtpPayload,
} from "@/types";

export const authRequests = {
  loginAdmin: (payload: AdminLoginPayload) =>
    apiClient.post<ApiResponse, AdminLoginPayload>(
      "/users/admin/login",
      payload,
      "Failed to initiate admin login",
    ),

  verifyAdminLogin: (payload: VerifyAdminOtpPayload) =>
    apiClient.post<ApiDataResponse<string>, VerifyAdminOtpPayload>(
      "/users/admin/verify-login",
      payload,
      "Invalid or expired OTP",
    ),

  resendAdminOtp: (email: string) =>
    apiClient.post<ApiResponse, { email: string }>(
      "/users/admin/resend-otp",
      { email },
      "Failed to resend admin OTP",
    ),

  forgotPassword: (payload: ForgotPasswordPayload) =>
    apiClient.post<ApiResponse, ForgotPasswordPayload>(
      "/users/forgot-password",
      payload,
      "Failed to send password reset email",
    ),

  resetPassword: ({ token, password }: ResetPasswordPayload) =>
    apiClient.post<ApiResponse, { password: string }>(
      `/users/reset-password/${token}`,
      { password },
      "Failed to reset password",
    ),

  getLoggedInAdmin: () =>
    apiClient.get<ApiDataResponse<AdminUser>>(
      "/users/get-logged-in-user",
      "Failed to fetch logged-in admin",
    ),

  updateProfile: (payload: UpdateProfilePayload) => {
    const formData = new FormData();
    formData.append("firstName", payload.firstName);
    formData.append("lastName", payload.lastName);
    if (payload.phoneNumber !== undefined) formData.append("phoneNumber", payload.phoneNumber);
    if (payload.address !== undefined) formData.append("address", payload.address);
    if (payload.avatar) formData.append("avatar", payload.avatar);

    return apiClient.put<ApiDataResponse<AdminUser>, FormData>(
      "/profile/update",
      formData,
      "Failed to update profile",
    );
  },

  changePassword: (payload: ChangePasswordPayload) =>
    apiClient.put<ApiResponse, ChangePasswordPayload>(
      "/profile/change-password",
      payload,
      "Failed to change password",
    ),
};


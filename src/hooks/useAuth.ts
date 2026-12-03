"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authRequests } from "@/lib/requests";
import { clearAuth, getAuthToken, setAuthToken } from "@/utils/auth";
import { toast } from "sonner";
import type {
  AdminLoginPayload,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  UpdateProfilePayload,
  VerifyAdminOtpPayload,
} from "@/types";

export const AUTH_QUERY_KEY = ["admin-auth-user"] as const;

export const useGetLoggedInAdmin = () =>
  useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      const token = await getAuthToken();
      if (!token) return null;
      const res = await authRequests.getLoggedInAdmin();
      return res.data;
    },
    retry: false,
  });

export const useAdminLogin = () =>
  useMutation({
    mutationFn: (payload: AdminLoginPayload) => authRequests.loginAdmin(payload),
    onSuccess: (res) => {
      toast.success(res.message || "Admin OTP sent to your email.");
    },
  });

export const useVerifyAdminLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: VerifyAdminOtpPayload) =>
      authRequests.verifyAdminLogin(payload),
    onSuccess: (res) => {
      if (res.data) {
        setAuthToken(res.data);
      }
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      toast.success(res.message || "Welcome back!");
    },
  });
};

export const useResendAdminOtp = () =>
  useMutation({
    mutationFn: (email: string) => authRequests.resendAdminOtp(email),
    onSuccess: (res) => {
      toast.success(res.message || "New OTP sent.");
    },
  });

export const useForgotPassword = () =>
  useMutation({
    mutationFn: (payload: ForgotPasswordPayload) =>
      authRequests.forgotPassword(payload),
    onSuccess: (res) => {
      toast.success(res.message || "Password reset email sent.");
    },
  });

export const useResetPassword = () =>
  useMutation({
    mutationFn: (payload: ResetPasswordPayload) =>
      authRequests.resetPassword(payload),
    onSuccess: (res) => {
      toast.success(res.message || "Password reset successfully.");
    },
  });

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      authRequests.updateProfile(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      toast.success(res.message || "Profile updated.");
    },
  });
};

export const useChangePassword = () =>
  useMutation({
    mutationFn: (payload: ChangePasswordPayload) =>
      authRequests.changePassword(payload),
    onSuccess: (res) => {
      toast.success(res.message || "Password changed.");
    },
  });

export const useLogoutAdmin = () => {
  const queryClient = useQueryClient();
  return () => {
    clearAuth();
    queryClient.clear();
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  };
};


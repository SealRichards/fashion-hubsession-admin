import type { CloudinaryAsset, MongoEntity } from "./common";

export type UserRole = "user" | "admin";

export type AdminUser = MongoEntity & {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  avatar: CloudinaryAsset;
  role: UserRole;
  isVerified: boolean;
};

export type AdminLoginPayload = {
  email: string;
  password: string;
};

export type VerifyAdminOtpPayload = {
  email: string;
  otp: string;
};

export type ForgotPasswordPayload = {
  email: string;
};

export type ResetPasswordPayload = {
  token: string;
  password: string;
};

export type UpdateProfilePayload = {
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  address?: string;
  avatar?: File;
};

export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};


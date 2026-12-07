"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FHLogo } from "@/components/brand/FHLogo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import {
  useAdminLogin,
  useResendAdminOtp,
  useVerifyAdminLogin,
} from "@/hooks";
import { setPendingEmail } from "@/utils/auth";
import {
  adminLoginSchema,
  verifyAdminOtpSchema,
  type AdminLoginFormValues,
  type VerifyAdminOtpFormValues,
} from "@/validations/auth";

export default function AdminLoginPage() {
  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [pendingEmail, setLocalPendingEmail] = useState("");

  const loginMutation = useAdminLogin();
  const verifyMutation = useVerifyAdminLogin();
  const resendMutation = useResendAdminOtp();

  const credentialsForm = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
  });

  const otpForm = useForm<VerifyAdminOtpFormValues>({
    resolver: zodResolver(verifyAdminOtpSchema),
    defaultValues: { email: "", otp: "" },
  });

  const onSubmitCredentials = async (values: AdminLoginFormValues) => {
    await loginMutation.mutateAsync(values);
    setPendingEmail(values.email);
    setLocalPendingEmail(values.email);
    otpForm.setValue("email", values.email);
    otpForm.setValue("otp", "");
    setStep("otp");
  };

  const onSubmitOtp = async (values: VerifyAdminOtpFormValues) => {
    await verifyMutation.mutateAsync(values);
    window.location.replace("/dashboard");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-black px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <FHLogo variant="dark" />
        </div>

        {step === "credentials" ? (
          <Card className="border-brand-gold/30 bg-card shadow-2xl">
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl">Admin Sign In</CardTitle>
              <CardDescription>
                Enter your Fashion Hubsession administrator credentials to receive a 6-digit OTP.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={credentialsForm.handleSubmit(onSubmitCredentials)}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="fashionhubsessionfh@gmail.com"
                    {...credentialsForm.register("email")}
                  />
                  {credentialsForm.formState.errors.email && (
                    <p className="text-xs text-destructive">
                      {credentialsForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link
                      href="/forgot-password"
                      className="text-xs text-brand-taupe underline hover:text-brand-black"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <PasswordInput
                    id="password"
                    placeholder="••••••••••••"
                    {...credentialsForm.register("password")}
                  />
                  {credentialsForm.formState.errors.password && (
                    <p className="text-xs text-destructive">
                      {credentialsForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? "Sending OTP..." : "Continue with OTP"}
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-brand-gold/30 bg-card shadow-2xl">
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl">Verify Admin OTP</CardTitle>
              <CardDescription>
                Enter the 6-digit verification code sent to{" "}
                <strong className="text-foreground">{pendingEmail}</strong>.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={otpForm.handleSubmit(onSubmitOtp)}
                className="space-y-4"
              >
                <input type="hidden" {...otpForm.register("email")} />

                <div className="space-y-1.5">
                  <Label htmlFor="otp">6-Digit OTP</Label>
                  <Input
                    id="otp"
                    type="text"
                    maxLength={6}
                    autoFocus
                    placeholder="123456"
                    className="text-center text-lg tracking-[0.4em]"
                    {...otpForm.register("otp")}
                  />
                  {otpForm.formState.errors.otp && (
                    <p className="text-xs text-destructive">
                      {otpForm.formState.errors.otp.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={verifyMutation.isPending}
                >
                  {verifyMutation.isPending
                    ? "Verifying..."
                    : "Verify & Enter Console"}
                </Button>

                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    disabled={!pendingEmail || resendMutation.isPending}
                    onClick={() => resendMutation.mutate(pendingEmail)}
                    className="text-brand-taupe underline hover:text-foreground disabled:opacity-50"
                  >
                    {resendMutation.isPending ? "Sending..." : "Resend OTP"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep("credentials")}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    Back to login
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

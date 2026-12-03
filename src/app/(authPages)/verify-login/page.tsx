"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FHLogo } from "@/components/brand/FHLogo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useResendAdminOtp, useVerifyAdminLogin } from "@/hooks";
import { getPendingEmail } from "@/utils/auth";
import { verifyAdminOtpSchema, type VerifyAdminOtpFormValues } from "@/validations/auth";

export default function VerifyAdminLoginPage() {
  const router = useRouter();
  const verifyMutation = useVerifyAdminLogin();
  const resendMutation = useResendAdminOtp();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<VerifyAdminOtpFormValues>({
    resolver: zodResolver(verifyAdminOtpSchema),
    defaultValues: { email: "", otp: "" },
  });

  useEffect(() => {
    const pending = getPendingEmail();
    if (pending) {
      setValue("email", pending);
    }
  }, [setValue]);

  const emailValue = watch("email");

  const onSubmit = async (values: VerifyAdminOtpFormValues) => {
    await verifyMutation.mutateAsync(values);
    router.replace("/dashboard");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-black px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <FHLogo variant="dark" />
        </div>
        <Card className="border-brand-gold/30 bg-card shadow-2xl">
          <CardHeader>
            <CardTitle className="text-xl">Verify Admin OTP</CardTitle>
            <CardDescription>
              Enter the 6-digit verification code sent to your administrator email.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Admin Email</Label>
                <Input id="email" type="email" {...register("email")} />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="otp">6-Digit OTP</Label>
                <Input
                  id="otp"
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  className="text-center text-lg tracking-[0.4em]"
                  {...register("otp")}
                />
                {errors.otp && (
                  <p className="text-xs text-destructive">{errors.otp.message}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={verifyMutation.isPending}
              >
                {verifyMutation.isPending ? "Verifying..." : "Verify & Enter Console"}
              </Button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  disabled={!emailValue || resendMutation.isPending}
                  onClick={() => resendMutation.mutate(emailValue)}
                  className="text-brand-taupe hover:text-foreground underline disabled:opacity-50"
                >
                  {resendMutation.isPending ? "Sending..." : "Resend OTP"}
                </button>
                <Link href="/login" className="text-muted-foreground hover:text-foreground">
                  Back to login
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


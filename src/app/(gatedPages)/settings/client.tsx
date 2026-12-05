"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Instagram,
  KeyRound,
  Mail,
  MapPin,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { FormPageSkeleton } from "@/components/Skeletons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileUploadField } from "@/components/ui/file-upload-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, StatusBadge } from "@/components/shared";
import {
  useChangePassword,
  useGetLoggedInAdmin,
  usePaymentConfig,
  useUpdateProfile,
} from "@/hooks";
import { formatDate } from "@/utils/formatters";
import {
  changePasswordSchema,
  profileSettingsSchema,
  type ChangePasswordFormValues,
  type ProfileSettingsFormValues,
} from "@/validations/settings";

const BRAND_PALETTE = [
  { name: "Obsidian Black", hex: "#0B0B0B" },
  { name: "Atelier Gold", hex: "#C6A15B" },
  { name: "Warm Ivory", hex: "#F5F0E6" },
  { name: "Camel Taupe", hex: "#A58B72" },
  { name: "Pure White", hex: "#FFFFFF" },
];

export default function SettingsClient() {
  const { data: admin, isLoading } = useGetLoggedInAdmin();
  const { data: paymentConfig } = usePaymentConfig();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const profileForm = useForm<ProfileSettingsFormValues>({
    resolver: zodResolver(profileSettingsSchema),
    values: {
      firstName: admin?.firstName ?? "",
      lastName: admin?.lastName ?? "",
      phoneNumber: admin?.phoneNumber ?? "",
      address: admin?.address ?? "",
    },
  });

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  if (isLoading || !admin) return <FormPageSkeleton />;

  const handleCopyHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    toast.success(`Copied ${hex}`);
    setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1500);
  };

  const maskedPublicKey = paymentConfig?.publicKey
    ? `${paymentConfig.publicKey.slice(0, 11)}••••••${paymentConfig.publicKey.slice(-4)}`
    : "Not configured";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Studio Settings"
        description="Manage your administrator profile, account security, and Fashion Hubsession brand & gateway configuration."
        breadcrumbs={[{ label: "Console", href: "/dashboard" }, { label: "Settings" }]}
      />

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile">
            <UserCheck className="h-3.5 w-3.5" />
            <span>Profile</span>
          </TabsTrigger>
          <TabsTrigger value="security">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Security</span>
          </TabsTrigger>
          <TabsTrigger value="brand">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Brand &amp; Paystack</span>
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: PROFILE */}
        <TabsContent value="profile" className="mt-0">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Identity Card */}
            <Card className="h-fit lg:col-span-4">
              <CardHeader className="border-b pb-4">
                <CardTitle className="text-base">Administrator Identity</CardTitle>
                <CardDescription>Live console profile preview</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5 pt-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-brand-gold/50 bg-brand-black text-lg font-bold text-brand-gold">
                    {avatarPreview || admin.avatar?.url ? (
                      <img
                        src={avatarPreview || admin.avatar?.url}
                        alt={admin.firstName}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <span>
                        {admin.firstName?.[0]}
                        {admin.lastName?.[0]}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-serif text-lg font-bold">
                      {admin.firstName} {admin.lastName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {admin.email}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge className="rounded-full text-[10px] uppercase tracking-wider">
                        Administrator
                      </Badge>
                      {admin.isVerified ? (
                        <Badge
                          variant="outline"
                          className="gap-1 rounded-full text-[10px] uppercase tracking-wider"
                        >
                          <CheckCircle2 className="h-2.5 w-2.5 text-emerald-600" />
                          Verified
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 border-t pt-4 text-xs">
                  <div className="flex items-center gap-2.5 text-muted-foreground">
                    <Mail className="h-3.5 w-3.5 text-brand-gold" />
                    <span className="truncate text-foreground">{admin.email}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-muted-foreground">
                    <Phone className="h-3.5 w-3.5 text-brand-gold" />
                    <span className="text-foreground">
                      {admin.phoneNumber || "No phone saved"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-muted-foreground">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-gold" />
                    <span className="text-foreground">
                      {admin.address || "No studio address saved"}
                    </span>
                  </div>
                  <p className="pt-1 text-[11px] text-muted-foreground">
                    Account created {formatDate(admin.createdAt)}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Right Edit Form */}
            <Card className="lg:col-span-8">
              <CardHeader className="border-b pb-4">
                <CardTitle className="text-base">Personal &amp; Contact Details</CardTitle>
                <CardDescription>
                  Update your display name, studio contact number, and avatar shown across the fulfillment console.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <form
                  onSubmit={profileForm.handleSubmit((vals) =>
                    updateProfile.mutate({
                      ...vals,
                      avatar: avatarFile ?? undefined,
                    }),
                  )}
                  className="space-y-5"
                >
                  <div className="space-y-1.5">
                    <Label>Profile Portrait</Label>
                    <FileUploadField
                      accept="image/*"
                      previewUrl={avatarPreview || admin.avatar?.url || null}
                      fileName={avatarFile?.name}
                      placeholder="Upload administrator portrait"
                      helperText="PNG, JPG or WEBP · Recommended square portrait"
                      onFilesSelected={(files) => {
                        const file = files[0] ?? null;
                        setAvatarFile(file);
                        setAvatarPreview(file ? URL.createObjectURL(file) : null);
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input id="firstName" {...profileForm.register("firstName")} />
                      {profileForm.formState.errors.firstName ? (
                        <p className="text-xs text-destructive">
                          {profileForm.formState.errors.firstName.message}
                        </p>
                      ) : null}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input id="lastName" {...profileForm.register("lastName")} />
                      {profileForm.formState.errors.lastName ? (
                        <p className="text-xs text-destructive">
                          {profileForm.formState.errors.lastName.message}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="phoneNumber">Phone / WhatsApp</Label>
                    <Input
                      id="phoneNumber"
                      placeholder="e.g. +234 802 117 5935"
                      {...profileForm.register("phoneNumber")}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="address">Atelier / Studio Address</Label>
                    <Input
                      id="address"
                      placeholder="Lagos Atelier street & district"
                      {...profileForm.register("address")}
                    />
                  </div>

                  <div className="flex justify-end border-t pt-4">
                    <Button type="submit" disabled={updateProfile.isPending}>
                      {updateProfile.isPending ? "Saving Changes..." : "Save Profile"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 2: SECURITY */}
        <TabsContent value="security" className="mt-0">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Security Posture Card */}
            <Card className="h-fit lg:col-span-4">
              <CardHeader className="border-b pb-4">
                <CardTitle className="text-base">Security Posture</CardTitle>
                <CardDescription>Console access &amp; credentials</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-5 text-xs">
                <div className="flex items-center gap-3 rounded-xl border bg-muted/20 p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-black text-brand-gold">
                    <KeyRound className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">OTP &amp; JWT Protected</p>
                    <p className="text-muted-foreground">
                      Admin login requires verified OTP challenge
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Password Guidelines
                  </p>
                  <ul className="space-y-2 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-gold" />
                      <span>Use at least 6+ characters (8+ recommended).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-gold" />
                      <span>Combine uppercase, lowercase, numbers, and symbols.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-gold" />
                      <span>Rotate credentials if team access changes.</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Right Password Update Form */}
            <Card className="lg:col-span-8">
              <CardHeader className="border-b pb-4">
                <CardTitle className="text-base">Change Administrator Password</CardTitle>
                <CardDescription>
                  Enter your current password to authorize a credential update for {admin.email}.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <form
                  onSubmit={passwordForm.handleSubmit(async (vals) => {
                    await changePassword.mutateAsync({
                      currentPassword: vals.currentPassword,
                      newPassword: vals.newPassword,
                    });
                    passwordForm.reset();
                  })}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <PasswordInput
                      id="currentPassword"
                      {...passwordForm.register("currentPassword")}
                    />
                    {passwordForm.formState.errors.currentPassword ? (
                      <p className="text-xs text-destructive">
                        {passwordForm.formState.errors.currentPassword.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="newPassword">New Password</Label>
                      <PasswordInput
                        id="newPassword"
                        {...passwordForm.register("newPassword")}
                      />
                      {passwordForm.formState.errors.newPassword ? (
                        <p className="text-xs text-destructive">
                          {passwordForm.formState.errors.newPassword.message}
                        </p>
                      ) : null}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <PasswordInput
                        id="confirmPassword"
                        {...passwordForm.register("confirmPassword")}
                      />
                      {passwordForm.formState.errors.confirmPassword ? (
                        <p className="text-xs text-destructive">
                          {passwordForm.formState.errors.confirmPassword.message}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex justify-end border-t pt-4">
                    <Button type="submit" disabled={changePassword.isPending}>
                      {changePassword.isPending
                        ? "Updating Password..."
                        : "Update Password"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 3: BRAND & PAYSTACK */}
        <TabsContent value="brand" className="mt-0">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Brand Identity & Palette */}
            <Card className="lg:col-span-6">
              <CardHeader className="border-b pb-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Store className="h-4 w-4 text-brand-gold" />
                      Fashion Hubsession Brand Profile
                    </CardTitle>
                    <CardDescription>
                      Official storefront metadata and design tokens
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="rounded-full text-[10px]">
                    Luxury Atelier
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-5 pt-5 text-sm">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border bg-muted/20 p-3.5">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Brand Name
                    </p>
                    <p className="mt-1 font-serif font-bold">Fashion Hubsession</p>
                  </div>
                  <div className="rounded-xl border bg-muted/20 p-3.5">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Creative Director
                    </p>
                    <p className="mt-1 font-semibold">Omodunni Alawale</p>
                  </div>
                  <div className="rounded-xl border bg-muted/20 p-3.5">
                    <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                      <Phone className="h-3 w-3 text-brand-gold" />
                      WhatsApp Concierge
                    </p>
                    <p className="mt-1 font-mono text-xs font-semibold">
                      {paymentConfig?.whatsappNumber || "08021175935"}
                    </p>
                  </div>
                  <div className="rounded-xl border bg-muted/20 p-3.5">
                    <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                      <Instagram className="h-3 w-3 text-brand-gold" />
                      Instagram
                    </p>
                    <p className="mt-1 truncate text-xs font-semibold">
                      @fashionhubsessionbyomodunni
                    </p>
                  </div>
                </div>

                <div className="space-y-3 border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <Palette className="h-3.5 w-3.5 text-brand-gold" />
                      Official Color Tokens
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Click swatch to copy hex
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {BRAND_PALETTE.map((swatch) => {
                      const isCopied = copiedHex === swatch.hex;
                      return (
                        <button
                          key={swatch.hex}
                          type="button"
                          onClick={() => handleCopyHex(swatch.hex)}
                          className="flex items-center gap-2.5 rounded-xl border bg-card p-2.5 text-left transition hover:border-brand-gold/60"
                        >
                          <span
                            className="h-7 w-7 shrink-0 rounded-lg border shadow-sm"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-semibold">
                              {swatch.name}
                            </p>
                            <p className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                              {swatch.hex}
                              {isCopied ? (
                                <Check className="h-2.5 w-2.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-2.5 w-2.5 opacity-60" />
                              )}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Paystack Gateway Status */}
            <Card className="lg:col-span-6">
              <CardHeader className="border-b pb-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <CreditCard className="h-4 w-4 text-brand-gold" />
                      Paystack Payment Gateway
                    </CardTitle>
                    <CardDescription>
                      Live settlement &amp; checkout configuration status
                    </CardDescription>
                  </div>
                  <StatusBadge
                    status={paymentConfig?.isConfigured ? "active" : "pending"}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-5 text-xs">
                <div className="rounded-xl border border-brand-gold/30 bg-brand-black p-4 text-brand-ivory">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-widest text-brand-gold">
                      Primary Gateway
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                      {paymentConfig?.provider || "Paystack"}
                    </span>
                  </div>
                  <p className="mt-2 font-serif text-xl font-bold">
                    {paymentConfig?.isConfigured
                      ? "Online Checkout & Gift Cards Active"
                      : "Awaiting Paystack Environment Keys"}
                  </p>
                  <p className="mt-1 text-white/65">
                    Handles card/transfer checkout, Paystack webhooks, and automated E-Gift Card issuance.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between rounded-xl border bg-muted/20 px-4 py-3">
                    <span className="text-muted-foreground">Settlement Currency</span>
                    <span className="font-mono font-semibold text-foreground">
                      {paymentConfig?.currency || "NGN"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border bg-muted/20 px-4 py-3">
                    <span className="text-muted-foreground">Public Key</span>
                    <span className="font-mono font-medium text-foreground">
                      {maskedPublicKey}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border bg-muted/20 px-4 py-3">
                    <span className="text-muted-foreground">Webhook &amp; Verify Flow</span>
                    <span className="font-semibold text-emerald-600">
                      Automated Verification
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
                  <span className="text-[11px] text-muted-foreground">
                    Inspect live settlements &amp; gift card redemptions
                  </span>
                  <Button asChild size="sm" variant="outline">
                    <Link href="/transactions" className="gap-1.5">
                      <span>Open Transactions</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

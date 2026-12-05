"use client";

import { FormPageSkeleton } from "@/components/Skeletons";
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, StatusBadge } from "@/components/shared";
import {
  useChangePassword,
  useGetLoggedInAdmin,
  usePaymentConfig,
  useUpdateProfile,
} from "@/hooks";
import {
  changePasswordSchema,
  profileSettingsSchema,
  type ChangePasswordFormValues,
  type ProfileSettingsFormValues,
} from "@/validations/settings";

export default function SettingsClient() {
  const { data: admin, isLoading } = useGetLoggedInAdmin();
  const { data: paymentConfig } = usePaymentConfig();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your administrator profile, security, and Fashion Hubsession brand configuration."
        breadcrumbs={[{ label: "Console", href: "/dashboard" }, { label: "Settings" }]}
      />

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="brand">Brand &amp; Paystack</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Administrator Profile</CardTitle>
              <CardDescription>Update your personal contact details.</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={profileForm.handleSubmit((vals) => updateProfile.mutate(vals))}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" {...profileForm.register("firstName")} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" {...profileForm.register("lastName")} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phoneNumber">Phone / WhatsApp</Label>
                  <Input id="phoneNumber" {...profileForm.register("phoneNumber")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" {...profileForm.register("address")} />
                </div>
                <Button type="submit" disabled={updateProfile.isPending}>
                  {updateProfile.isPending ? "Saving..." : "Save Profile"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-4">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Keep your administrator account secure.</CardDescription>
            </CardHeader>
            <CardContent>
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
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="newPassword">New Password</Label>
                  <PasswordInput
                    id="newPassword"
                    {...passwordForm.register("newPassword")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <PasswordInput
                    id="confirmPassword"
                    {...passwordForm.register("confirmPassword")}
                  />
                </div>
                <Button type="submit" disabled={changePassword.isPending}>
                  {changePassword.isPending ? "Updating..." : "Update Password"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="brand" className="mt-4">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Fashion Hubsession Brand &amp; Gateway Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground">Brand Name</span>
                <span className="font-semibold">Fashion Hubsession</span>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground">Business Owner</span>
                <span className="font-semibold">Omodunni Alawale</span>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground">WhatsApp Concierge</span>
                <span className="font-semibold">08021175935</span>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground">Instagram</span>
                <span className="font-semibold">@fashionhubsessionbyomodunni</span>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground">Paystack Gateway</span>
                <StatusBadge
                  status={paymentConfig?.isConfigured ? "active" : "pending"}
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <span className="text-xs text-muted-foreground">Brand Palette:</span>
                {["#0B0B0B", "#C6A15B", "#F5F0E6", "#A58B72", "#FFFFFF"].map((hex) => (
                  <span
                    key={hex}
                    className="h-5 w-5 rounded-full border"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}


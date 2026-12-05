"use client";

import React, { useMemo } from "react";
import { Mail, Send, Trash2, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TablePageSkeleton } from "@/components/Skeletons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CustomSelect } from "@/components/ui/custom-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, PageHeader, StatCard, StatusBadge } from "@/components/shared";
import {
  useCreateNewsletterTemplate,
  useDeleteNewsletterSubscriber,
  useNewsletterSubscribers,
  useNewsletterTemplates,
  useSendNewsletterTemplate,
} from "@/hooks";
import {
  newsletterTemplateSchema,
  type NewsletterTemplateFormValues,
} from "@/validations/store";
import { formatDate } from "@/utils/formatters";

export default function NewsletterPage() {
  const { data: subscribers = [], isLoading: loadingSubs } =
    useNewsletterSubscribers();
  const { data: templates = [], isLoading: loadingTpls } =
    useNewsletterTemplates();
  const createTemplate = useCreateNewsletterTemplate();
  const sendTemplate = useSendNewsletterTemplate();
  const deleteSub = useDeleteNewsletterSubscriber();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<NewsletterTemplateFormValues>({
    resolver: zodResolver(newsletterTemplateSchema),
    defaultValues: { category: "collection" },
  });

  const totalDispatches = useMemo(
    () => templates.reduce((sum, t) => sum + Number(t.sentCount || 0), 0),
    [templates],
  );

  const onSubmit = async (values: NewsletterTemplateFormValues) => {
    await createTemplate.mutateAsync(values);
    reset({ category: "collection", name: "", subject: "", htmlContent: "" });
  };

  if (loadingSubs || loadingTpls) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="VIP Newsletter & Circle"
        description="Manage Fashion Hubsession VIP subscribers and dispatch collection campaigns via Resend."
        breadcrumbs={[
          { label: "Editorial & Concierge", href: "/dashboard" },
          { label: "VIP Newsletter" },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="VIP Subscribers" value={subscribers.length} />
        <StatCard label="Saved Campaigns" value={templates.length} />
        <StatCard label="Total Campaign Sends" value={totalDispatches} />
      </div>

      <Tabs defaultValue="campaigns" className="space-y-6">
        <TabsList>
          <TabsTrigger value="campaigns">
            <Mail className="h-3.5 w-3.5" />
            <span>Campaigns ({templates.length})</span>
          </TabsTrigger>
          <TabsTrigger value="subscribers">
            <Users className="h-3.5 w-3.5" />
            <span>Subscribers ({subscribers.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="mt-0">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="h-fit lg:col-span-5">
              <CardHeader className="border-b pb-4">
                <CardTitle className="text-base">Create Campaign Template</CardTitle>
                <CardDescription>
                  Draft reusable lookbook and launch emails for VIP clients
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Template Name</Label>
                    <Input
                      id="name"
                      placeholder="Aso-Oke Heritage Drop"
                      {...register("name")}
                    />
                    {errors.name ? (
                      <p className="text-xs text-destructive">
                        {errors.name.message}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="subject">Email Subject</Label>
                    <Input
                      id="subject"
                      placeholder="Elevate Your Style — New Handcrafted Pieces"
                      {...register("subject")}
                    />
                    {errors.subject ? (
                      <p className="text-xs text-destructive">
                        {errors.subject.message}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="category">Category</Label>
                    <CustomSelect
                      id="category"
                      value={watch("category") || "collection"}
                      onValueChange={(val) =>
                        setValue(
                          "category",
                          val as NewsletterTemplateFormValues["category"],
                        )
                      }
                      options={[
                        { value: "new_arrivals", label: "New Arrivals" },
                        { value: "collection", label: "Collection" },
                        { value: "sale", label: "Sale" },
                        { value: "lookbook", label: "Lookbook" },
                        { value: "general", label: "General" },
                      ]}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="htmlContent">Email Body (HTML or Text)</Label>
                    <Textarea
                      id="htmlContent"
                      rows={5}
                      {...register("htmlContent")}
                    />
                    {errors.htmlContent ? (
                      <p className="text-xs text-destructive">
                        {errors.htmlContent.message}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={createTemplate.isPending}
                  >
                    {createTemplate.isPending ? "Saving Template..." : "Save Template"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader className="border-b pb-4">
                <CardTitle className="text-base">
                  Saved Campaign Templates ({templates.length})
                </CardTitle>
                <CardDescription>
                  Dispatch any saved template to all active VIP subscribers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 pt-5">
                {templates.length === 0 ? (
                  <EmptyState
                    title="No campaign templates yet"
                    description="Create a template on the left to start sending VIP lookbook dispatches."
                  />
                ) : (
                  templates.map((tpl) => (
                    <div
                      key={tpl._id}
                      className="flex flex-col gap-3 rounded-xl border bg-card p-4 transition hover:border-brand-gold/50 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-semibold">{tpl.name}</h4>
                          <StatusBadge status={tpl.status} />
                          <Badge
                            variant="outline"
                            className="rounded-full text-[10px] capitalize"
                          >
                            {tpl.category.replace("_", " ")}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {tpl.subject} · Sent {tpl.sentCount} time(s)
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        disabled={sendTemplate.isPending}
                        onClick={() => sendTemplate.mutate({ id: tpl._id })}
                        className="shrink-0 gap-1.5"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send Campaign
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="subscribers" className="mt-0">
          {subscribers.length === 0 ? (
            <EmptyState
              title="No VIP subscribers yet"
              description="Clients who join the VIP Circle from the storefront footer will appear here."
            />
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Source</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Subscribed</th>
                      <th className="px-4 py-3 font-medium text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {subscribers.map((sub) => (
                      <tr key={sub._id} className="transition hover:bg-muted/20">
                        <td className="px-4 py-3.5 font-medium">{sub.email}</td>
                        <td className="px-4 py-3.5 capitalize text-xs">
                          <Badge variant="outline" className="rounded-full text-[10px]">
                            {sub.source}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={sub.status} />
                        </td>
                        <td className="px-4 py-3.5 text-xs text-muted-foreground">
                          {formatDate(sub.subscribedAt)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteSub.mutate(sub._id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

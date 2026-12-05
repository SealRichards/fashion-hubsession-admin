"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React from "react";
import { Send, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CustomSelect } from "@/components/ui/custom-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, StatusBadge } from "@/components/shared";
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
  const { data: subscribers = [], isLoading: loadingSubs } = useNewsletterSubscribers();
  const { data: templates = [], isLoading: loadingTpls } = useNewsletterTemplates();
  const createTemplate = useCreateNewsletterTemplate();
  const sendTemplate = useSendNewsletterTemplate();
  const deleteSub = useDeleteNewsletterSubscriber();

  const { register, handleSubmit, setValue, watch, reset } = useForm<NewsletterTemplateFormValues>({
    resolver: zodResolver(newsletterTemplateSchema),
    defaultValues: { category: "collection" },
  });

  const onSubmit = async (values: NewsletterTemplateFormValues) => {
    await createTemplate.mutateAsync(values);
    reset();
  };

  if (loadingSubs || loadingTpls) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Newsletter & VIP Circle"
        description="Manage Fashion Hubsession subscribers and dispatch collection campaigns."
        breadcrumbs={[{ label: "Engagement", href: "/dashboard" }, { label: "Newsletter" }]}
      />

      <Tabs defaultValue="campaigns">
        <TabsList>
          <TabsTrigger value="campaigns">Campaigns ({templates.length})</TabsTrigger>
          <TabsTrigger value="subscribers">Subscribers ({subscribers.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="mt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Create Campaign Template</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Template Name</Label>
                    <Input id="name" placeholder="Aso-Oke Heritage Drop" {...register("name")} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="subject">Email Subject</Label>
                    <Input
                      id="subject"
                      placeholder="Elevate Your Style — New Handcrafted Bags"
                      {...register("subject")}
                    />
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
                    <Label htmlFor="htmlContent">HTML Content</Label>
                    <Textarea id="htmlContent" rows={5} {...register("htmlContent")} />
                  </div>
                  <Button type="submit" className="w-full" disabled={createTemplate.isPending}>
                    {createTemplate.isPending ? "Saving..." : "Save Template"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Saved Templates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {templates.map((tpl) => (
                  <div
                    key={tpl._id}
                    className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{tpl.name}</h4>
                        <StatusBadge status={tpl.status} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {tpl.subject} · Sent {tpl.sentCount} time(s)
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      disabled={sendTemplate.isPending}
                      onClick={() => sendTemplate.mutate({ id: tpl._id })}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" />
                      Send Campaign
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="subscribers" className="mt-4">
          <Card>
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
                    <tr key={sub._id}>
                      <td className="px-4 py-3 font-medium">{sub.email}</td>
                      <td className="px-4 py-3 capitalize text-xs">{sub.source}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={sub.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatDate(sub.subscribedAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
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
        </TabsContent>
      </Tabs>
    </div>
  );
}


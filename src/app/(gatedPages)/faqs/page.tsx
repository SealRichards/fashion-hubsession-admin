"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React from "react";
import { Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CustomSelect } from "@/components/ui/custom-select";
import { PageHeader, StatusBadge } from "@/components/shared";
import { useCreateFaq, useDeleteFaq, useFaqs } from "@/hooks";
import { faqSchema, type FaqFormValues } from "@/validations/store";

export default function FaqsPage() {
  const { data: faqs = [], isLoading } = useFaqs();
  const createFaq = useCreateFaq();
  const deleteFaq = useDeleteFaq();

  const { register, handleSubmit, setValue, watch, reset } = useForm<FaqFormValues>({
    resolver: zodResolver(faqSchema),
    defaultValues: { category: "Orders & Payment", order: 1, isActive: true },
  });

  const onSubmit = async (values: FaqFormValues) => {
    await createFaq.mutateAsync(values);
    reset();
  };

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="FAQs Management"
        description="Manage storefront Frequently Asked Questions for delivery, Paystack, and bag care."
        breadcrumbs={[{ label: "Engagement", href: "/dashboard" }, { label: "FAQs" }]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Add FAQ</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="question">Question</Label>
                <Input id="question" {...register("question")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <CustomSelect
                  id="category"
                  value={watch("category") || "Orders & Payment"}
                  onValueChange={(val) => setValue("category", val as FaqFormValues["category"])}
                  options={[
                    { value: "Orders & Payment", label: "Orders & Payment" },
                    { value: "Shipping & Delivery", label: "Shipping & Delivery" },
                    { value: "Product Care", label: "Product Care" },
                    { value: "Returns & Exchanges", label: "Returns & Exchanges" },
                    { value: "Custom Orders", label: "Custom Orders" },
                    { value: "General", label: "General" },
                  ]}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="answer">Answer</Label>
                <Textarea id="answer" rows={4} {...register("answer")} />
              </div>
              <Button type="submit" className="w-full" disabled={createFaq.isPending}>
                {createFaq.isPending ? "Saving..." : "Save FAQ"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Published FAQs ({faqs.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {faqs.map((faq) => (
              <div
                key={faq._id}
                className="flex items-start justify-between rounded-lg border p-3.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm">{faq.question}</h4>
                    <StatusBadge status={faq.isActive ? "active" : "inactive"} />
                  </div>
                  <p className="text-xs text-muted-foreground">{faq.answer}</p>
                </div>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => deleteFaq.mutate(faq._id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Percent, Tag, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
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
import {
  EmptyState,
  PageHeader,
  StatCard,
  StatusBadge,
} from "@/components/shared";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import { useCreateDiscount, useDeleteDiscount, useDiscounts } from "@/hooks";
import { discountSchema, type DiscountFormValues } from "@/validations/store";
import { formatDate } from "@/utils/formatters";

export default function DiscountsPage() {
  const { data: discounts = [], isLoading } = useDiscounts();
  const createDiscount = useCreateDiscount();
  const deleteDiscount = useDeleteDiscount();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<DiscountFormValues>({
    resolver: zodResolver(discountSchema),
    defaultValues: { discountPercentage: 10, isActive: true },
  });

  const stats = useMemo(() => {
    const active = discounts.filter((d) => d.isActive).length;
    const maxPct =
      discounts.length > 0
        ? Math.max(...discounts.map((d) => Number(d.discountPercentage || 0)))
        : 0;
    return {
      total: discounts.length,
      active,
      maxPct,
    };
  }, [discounts]);

  const onSubmit = async (values: DiscountFormValues) => {
    await createDiscount.mutateAsync(values);
    reset({ discountPercentage: 10, isActive: true, discountCode: "", expiryDate: "" });
  };

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    toast.success(`Copied ${code}`);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1500);
  };

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Promotions & Discount Codes"
        description="Create promotional codes for seasonal Fashion Hubsession drops and VIP client campaigns."
        breadcrumbs={[
          { label: "Treasury & Storefront", href: "/dashboard" },
          { label: "Promotions" },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Promo Codes" value={stats.total} />
        <StatCard label="Active Campaigns" value={stats.active} />
        <StatCard label="Highest Discount Offer" value={`${stats.maxPct}%`} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="h-fit lg:col-span-5">
          <CardHeader className="border-b pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Percent className="h-4 w-4 text-brand-gold" />
              Create Promo Code
            </CardTitle>
            <CardDescription>
              Codes are automatically validated at storefront checkout
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="discountCode">Code</Label>
                <Input
                  id="discountCode"
                  placeholder="HUBSESSION15"
                  className="font-mono uppercase"
                  {...register("discountCode")}
                />
                {errors.discountCode ? (
                  <p className="text-xs text-destructive">
                    {errors.discountCode.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="discountPercentage">Percentage (%)</Label>
                <Input
                  id="discountPercentage"
                  type="number"
                  min={1}
                  max={100}
                  {...register("discountPercentage")}
                />
                {errors.discountPercentage ? (
                  <p className="text-xs text-destructive">
                    {errors.discountPercentage.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="expiryDate">Expiry Date</Label>
                <CustomDatePicker
                  id="expiryDate"
                  value={watch("expiryDate") || ""}
                  onValueChange={(val) => setValue("expiryDate", val)}
                  placeholder="Select expiry date"
                />
                {errors.expiryDate ? (
                  <p className="text-xs text-destructive">
                    {errors.expiryDate.message}
                  </p>
                ) : null}
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={createDiscount.isPending}
              >
                {createDiscount.isPending ? "Creating..." : "Create Discount Code"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="border-b pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Tag className="h-4 w-4 text-brand-gold" />
              Active &amp; Past Codes ({discounts.length})
            </CardTitle>
            <CardDescription>
              Click any code badge to copy for marketing campaigns
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-5">
            {discounts.length === 0 ? (
              <EmptyState
                title="No promo codes created yet"
                description="Use the form on the left to launch your first seasonal promotion."
              />
            ) : (
              discounts.map((d) => {
                const isCopied = copiedId === d._id;
                return (
                  <div
                    key={d._id}
                    className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4 transition hover:border-brand-gold/50"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(d._id, d.discountCode)}
                          className="inline-flex items-center gap-1.5 rounded-lg border bg-muted/40 px-2.5 py-1 font-mono text-xs font-bold transition hover:bg-muted"
                        >
                          <span>{d.discountCode}</span>
                          {isCopied ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3 text-muted-foreground" />
                          )}
                        </button>
                        <Badge variant="secondary" className="rounded-full text-[10px]">
                          {d.discountPercentage}% OFF
                        </Badge>
                        <StatusBadge status={d.isActive ? "active" : "inactive"} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Expires {formatDate(d.expiryDate)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteDiscount.mutate(d._id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

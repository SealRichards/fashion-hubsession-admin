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
import { PageHeader, StatusBadge } from "@/components/shared";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import { useCreateDiscount, useDeleteDiscount, useDiscounts } from "@/hooks";
import { discountSchema, type DiscountFormValues } from "@/validations/store";
import { formatDate } from "@/utils/formatters";

export default function DiscountsPage() {
  const { data: discounts = [], isLoading } = useDiscounts();
  const createDiscount = useCreateDiscount();
  const deleteDiscount = useDeleteDiscount();

  const { register, handleSubmit, setValue, watch, reset } = useForm<DiscountFormValues>({
    resolver: zodResolver(discountSchema),
    defaultValues: { discountPercentage: 10, isActive: true },
  });

  const onSubmit = async (values: DiscountFormValues) => {
    await createDiscount.mutateAsync(values);
    reset();
  };

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Discounts"
        description="Create promotional codes for seasonal Fashion Hubsession drops."
        breadcrumbs={[{ label: "Store", href: "/dashboard" }, { label: "Discounts" }]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Create Promo Code</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="discountCode">Code</Label>
                <Input id="discountCode" placeholder="HUBSESSION15" {...register("discountCode")} />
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
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="expiryDate">Expiry Date</Label>
                <CustomDatePicker
                  id="expiryDate"
                  value={watch("expiryDate") || ""}
                  onValueChange={(val) => setValue("expiryDate", val)}
                  placeholder="Select expiry date"
                />
              </div>
              <Button type="submit" className="w-full" disabled={createDiscount.isPending}>
                {createDiscount.isPending ? "Creating..." : "Create Discount"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Active &amp; Past Codes ({discounts.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {discounts.map((d) => (
              <div
                key={d._id}
                className="flex items-center justify-between rounded-lg border p-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold">{d.discountCode}</span>
                    <StatusBadge status={d.isActive ? "active" : "inactive"} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {d.discountPercentage}% off · Expires {formatDate(d.expiryDate)}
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
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


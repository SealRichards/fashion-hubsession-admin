"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React from "react";
import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/shared";
import { useAdminReviews } from "@/hooks";
import { formatDate } from "@/utils/formatters";

export default function ReviewsPage() {
  const { data: reviews = [], isLoading } = useAdminReviews();

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Reviews"
        description="Customer ratings and testimonials across Fashion Hubsession pieces."
        breadcrumbs={[{ label: "Store", href: "/dashboard" }, { label: "Reviews" }]}
      />

      {reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          description="Customer product reviews will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <Card key={rev._id}>
              <CardContent className="space-y-2 p-5">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm">
                    {rev.product?.productName || "Product"}
                  </p>
                  <div className="flex items-center gap-1 text-brand-gold">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-xs font-bold text-foreground">{rev.rating}/5</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">&ldquo;{rev.review}&rdquo;</p>
                <p className="text-xs text-muted-foreground pt-1">
                  By {rev.user?.firstName} {rev.user?.lastName} · {formatDate(rev.createdAt)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}


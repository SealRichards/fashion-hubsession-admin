"use client";

import React, { useMemo, useState } from "react";
import { Quote, Star } from "lucide-react";
import { TablePageSkeleton } from "@/components/Skeletons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  EmptyState,
  PageHeader,
  SearchFilterBar,
  StatCard,
} from "@/components/shared";
import { useAdminReviews } from "@/hooks";
import { formatDate } from "@/utils/formatters";

export default function ReviewsPage() {
  const { data: reviews = [], isLoading } = useAdminReviews();
  const [search, setSearch] = useState("");

  const stats = useMemo(() => {
    const total = reviews.length;
    const avg =
      total > 0
        ? (
            reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / total
          ).toFixed(1)
        : "0.0";
    const fiveStars = reviews.filter((r) => r.rating === 5).length;
    return { total, avg, fiveStars };
  }, [reviews]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter(
      (r) =>
        (r.product?.productName || "").toLowerCase().includes(q) ||
        (r.review || "").toLowerCase().includes(q) ||
        `${r.user?.firstName || ""} ${r.user?.lastName || ""}`
          .toLowerCase()
          .includes(q),
    );
  }, [reviews, search]);

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Reviews & Testimonials"
        description="Verified client ratings and feedback across Fashion Hubsession pieces."
        breadcrumbs={[
          { label: "Treasury & Storefront", href: "/dashboard" },
          { label: "Client Reviews" },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Reviews" value={stats.total} />
        <StatCard label="Average Rating" value={`${stats.avg} / 5.0`} />
        <StatCard label="5-Star Testimonials" value={stats.fiveStars} />
      </div>

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search by piece name, client, or comment..."
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No reviews found"
          description="Verified client product reviews will appear here as orders are completed."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((rev) => {
            const firstName = rev.user?.firstName || "Client";
            const lastName = rev.user?.lastName || "";
            return (
              <Card
                key={rev._id}
                className="transition hover:border-brand-gold/50"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <Badge
                        variant="outline"
                        className="rounded-full text-[10px] uppercase tracking-wider"
                      >
                        Piece Review
                      </Badge>
                      <h3 className="font-serif text-base font-bold">
                        {rev.product?.productName || "Handcrafted Piece"}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1 rounded-full bg-brand-black px-2.5 py-1 text-brand-gold">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-3 w-3 ${
                            idx < rev.rating
                              ? "fill-current text-brand-gold"
                              : "text-white/25"
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-[11px] font-bold text-brand-ivory">
                        {rev.rating}.0
                      </span>
                    </div>
                  </div>

                  <div className="relative rounded-xl bg-muted/30 p-3.5 text-sm text-foreground/90">
                    <Quote className="mb-1 h-4 w-4 text-brand-gold/70" />
                    <p className="leading-relaxed">&ldquo;{rev.review}&rdquo;</p>
                  </div>

                  <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-black text-[10px] font-bold text-brand-gold">
                        {firstName[0]}
                        {lastName[0] || ""}
                      </span>
                      <span className="font-medium text-foreground">
                        {firstName} {lastName}
                      </span>
                    </div>
                    <span>{formatDate(rev.createdAt)}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

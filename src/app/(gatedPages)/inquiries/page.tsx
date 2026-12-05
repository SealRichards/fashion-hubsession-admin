"use client";

import React, { useMemo, useState } from "react";
import { Mail, MessageSquare, Phone, Trash2 } from "lucide-react";
import { TablePageSkeleton } from "@/components/Skeletons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  EmptyState,
  PageHeader,
  SearchFilterBar,
  StatCard,
  StatusBadge,
} from "@/components/shared";
import { useDeleteInquiry, useInquiries, useUpdateInquiry } from "@/hooks";
import { formatDateTime } from "@/utils/formatters";
import type { InquiryStatus } from "@/types";

const INQUIRY_STATUSES: InquiryStatus[] = [
  "pending",
  "reviewed",
  "contacted",
  "resolved",
  "archived",
];

type InquiryFilter = "all" | "pending" | "active" | "resolved";

export default function InquiriesPage() {
  const { data: inquiries = [], isLoading } = useInquiries();
  const updateInquiry = useUpdateInquiry();
  const deleteInquiry = useDeleteInquiry();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<InquiryFilter>("all");

  const stats = useMemo(() => {
    const pending = inquiries.filter((i) => i.status === "pending").length;
    const active = inquiries.filter(
      (i) => i.status === "reviewed" || i.status === "contacted",
    ).length;
    const resolved = inquiries.filter((i) => i.status === "resolved").length;
    return {
      total: inquiries.length,
      pending,
      active,
      resolved,
    };
  }, [inquiries]);

  const filtered = useMemo(() => {
    return inquiries.filter((inq) => {
      const matchesTab =
        filter === "all" ||
        (filter === "pending" && inq.status === "pending") ||
        (filter === "active" &&
          (inq.status === "reviewed" || inq.status === "contacted")) ||
        (filter === "resolved" && inq.status === "resolved");

      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        inq.fullName.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        (inq.subject || "").toLowerCase().includes(q) ||
        inq.message.toLowerCase().includes(q);

      return matchesTab && matchesSearch;
    });
  }, [filter, inquiries, search]);

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Concierge Inbox & Bespoke Inquiries"
        description="Respond to Contact Us messages, custom Aso-oke requests, and wholesale inquiries."
        breadcrumbs={[
          { label: "Editorial & Concierge", href: "/dashboard" },
          { label: "Concierge Inbox" },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Inquiries" value={stats.total} />
        <StatCard label="Awaiting Review" value={stats.pending} />
        <StatCard label="In Conversation" value={stats.active} />
        <StatCard label="Resolved" value={stats.resolved} />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={filter}
          onValueChange={(v) => setFilter(v as InquiryFilter)}
        >
          <TabsList>
            <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
            <TabsTrigger value="pending">Pending ({stats.pending})</TabsTrigger>
            <TabsTrigger value="active">Active ({stats.active})</TabsTrigger>
            <TabsTrigger value="resolved">Resolved ({stats.resolved})</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="w-full sm:max-w-xs">
          <SearchFilterBar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search client, subject, or message..."
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No inquiries match this view"
          description="Contact & bespoke order inquiries from customers will appear here."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((inq) => (
            <Card key={inq._id} className="transition hover:border-brand-gold/50">
              <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-black text-xs font-bold text-brand-gold">
                      <MessageSquare className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="font-serif text-base font-bold">
                      {inq.fullName}
                    </h3>
                    <StatusBadge status={inq.status} />
                    <Badge
                      variant="outline"
                      className="rounded-full text-[10px] capitalize"
                    >
                      {inq.inquiryType.replace("_", " ")}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <a
                      href={`mailto:${inq.email}`}
                      className="inline-flex items-center gap-1 hover:text-foreground"
                    >
                      <Mail className="h-3 w-3 text-brand-gold" />
                      {inq.email}
                    </a>
                    {inq.phone ? (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3 text-brand-gold" />
                        {inq.phone}
                      </span>
                    ) : null}
                    <span>· {formatDateTime(inq.createdAt)}</span>
                  </div>

                  {inq.subject ? (
                    <p className="text-sm font-semibold text-foreground">
                      {inq.subject}
                    </p>
                  ) : null}
                  <p className="rounded-xl bg-muted/25 p-3.5 text-sm leading-relaxed text-muted-foreground">
                    {inq.message}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                  <div className="w-36">
                    <CustomSelect
                      value={inq.status}
                      onValueChange={(val) =>
                        updateInquiry.mutate({
                          id: inq._id,
                          status: val as InquiryStatus,
                        })
                      }
                      className="h-8 text-xs"
                      options={INQUIRY_STATUSES.map((s) => ({
                        value: s,
                        label: s,
                      }))}
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button asChild size="sm" variant="outline">
                      <a href={`mailto:${inq.email}`} className="gap-1.5">
                        <Mail className="h-3 w-3" />
                        Reply
                      </a>
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteInquiry.mutate(inq._id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

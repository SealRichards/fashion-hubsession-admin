"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React from "react";
import { Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared";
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

export default function InquiriesPage() {
  const { data: inquiries = [], isLoading } = useInquiries();
  const updateInquiry = useUpdateInquiry();
  const deleteInquiry = useDeleteInquiry();

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer & Bespoke Inquiries"
        description="Respond to Contact Us messages, custom Aso-oke requests, and wholesale inquiries."
        breadcrumbs={[{ label: "Engagement", href: "/dashboard" }, { label: "Inquiries" }]}
      />

      {inquiries.length === 0 ? (
        <EmptyState
          title="No inquiries yet"
          description="Contact & bespoke order inquiries from customers will appear here."
        />
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <Card key={inq._id}>
              <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{inq.fullName}</h3>
                    <StatusBadge status={inq.status} />
                    <span className="rounded bg-muted px-2 py-0.5 text-[11px] capitalize">
                      {inq.inquiryType.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {inq.email} {inq.phone ? `· ${inq.phone}` : ""} ·{" "}
                    {formatDateTime(inq.createdAt)}
                  </p>
                  {inq.subject && <p className="text-sm font-medium">{inq.subject}</p>}
                  <p className="text-sm text-muted-foreground">{inq.message}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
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
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => deleteInquiry.mutate(inq._id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}


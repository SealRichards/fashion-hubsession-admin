import React from "react";
import { Badge } from "@/components/ui/badge";

const STATUS_VARIANTS: Record<
  string,
  "default" | "gold" | "secondary" | "outline" | "success" | "warning" | "destructive"
> = {
  // Orders / Shipments
  Delivered: "success",
  "Payment Confirmed": "gold",
  Handcrafting: "gold",
  "On the way": "warning",
  Processing: "secondary",
  Cancelled: "destructive",
  // Payments
  completed: "success",
  pending: "warning",
  failed: "destructive",
  refunded: "outline",
  // Inquiries & General
  resolved: "success",
  contacted: "gold",
  reviewed: "secondary",
  archived: "outline",
  active: "success",
  inactive: "outline",
  subscribed: "success",
  unsubscribed: "outline",
  sent: "success",
  draft: "secondary",
};

type StatusBadgeProps = {
  status: string;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant = STATUS_VARIANTS[status] ?? "outline";
  return (
    <Badge variant={variant} className={className}>
      {status}
    </Badge>
  );
}


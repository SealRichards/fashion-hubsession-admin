"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Ban,
  Check,
  Mail,
  MapPin,
  Package,
  Phone,
  Truck,
  UserCheck,
} from "lucide-react";
import { TablePageSkeleton } from "@/components/Skeletons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CustomSelect } from "@/components/ui/custom-select";
import { PageHeader, StatusBadge } from "@/components/shared";
import { useOrderDetail, useUpdateOrderStatus } from "@/hooks";
import { formatCurrency, formatDateTime, formatShortId } from "@/utils/formatters";
import type { OrderStatus } from "@/types";

const TIMELINE: OrderStatus[] = [
  "Processing",
  "Payment Confirmed",
  "Handcrafting",
  "On the way",
  "Delivered",
];

export default function ShipmentDetailClient({ id }: { id: string }) {
  const { data: order, isLoading } = useOrderDetail(id);
  const updateOrder = useUpdateOrderStatus();
  const [status, setStatus] = useState<OrderStatus>("Processing");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [issueRefund, setIssueRefund] = useState(false);

  useEffect(() => {
    if (order) {
      setStatus(order.status);
      setTrackingNumber(order.trackingNumber || "");
      setIssueRefund(order.paymentStatus === "completed");
    }
  }, [order]);

  if (isLoading) return <TablePageSkeleton />;
  if (!order) return null;

  const activeIdx = TIMELINE.indexOf(order.status);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Dispatch ${formatShortId(order._id)}`}
        description={`Placed ${formatDateTime(order.createdAt)} · ${order.email}`}
        breadcrumbs={[
          { label: "Store Home", href: "/dashboard" },
          { label: "Dispatch", href: "/shipments" },
          { label: formatShortId(order._id) },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/shipments" className="gap-1.5">
                <ArrowLeft className="h-3.5 w-3.5" />
                All Dispatch
              </Link>
            </Button>
            <StatusBadge status={order.status} />
          </div>
        }
      />

      {/* Fulfilment Progress Stepper */}
      <Card>
        <CardHeader className="border-b pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Fulfilment Milestone Tracker</CardTitle>
              <CardDescription>
                Real-time stage synced with client order tracking
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">Order:</span>
                <StatusBadge status={order.status} />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">Payment:</span>
                <StatusBadge status={order.paymentStatus} />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-5">
          {order.status === "Cancelled" ? (
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-900">
              <Ban className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="font-semibold">Order Cancelled</p>
                <p className="mt-0.5 text-rose-700">
                  Fulfilment has been halted for this order. Stock quantities and
                  any redeemed gift card credits have been restored.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
              {TIMELINE.map((step, idx) => {
                const reached = activeIdx >= idx;
                const isCurrent = activeIdx === idx;
                return (
                  <div
                    key={step}
                    className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-xs font-medium transition ${
                      reached
                        ? "border-brand-gold/60 bg-brand-black text-brand-ivory shadow-sm"
                        : "bg-muted/25 text-muted-foreground"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        reached
                          ? "bg-brand-gold text-brand-black"
                          : "border bg-background text-muted-foreground"
                      }`}
                    >
                      {reached ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{step}</p>
                      {isCurrent ? (
                        <p className="text-[10px] text-brand-gold">Current stage</p>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Dispatch Controls */}
        <Card className="h-fit lg:col-span-5">
          <CardHeader className="border-b pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Truck className="h-4 w-4 text-brand-gold" />
              Update Dispatch &amp; Tracking
            </CardTitle>
            <CardDescription>
              Assign courier waybill and notify the client on status change
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            <div className="space-y-1.5">
              <Label htmlFor="status">Order Status</Label>
              <CustomSelect
                id="status"
                value={status}
                onValueChange={(val) => setStatus(val as OrderStatus)}
                options={[...TIMELINE, "Cancelled"].map((s) => ({
                  value: s,
                  label: s,
                }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="trackingNumber">Courier Tracking Number</Label>
              <Input
                id="trackingNumber"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="e.g. DHL-FH-20261203"
              />
            </div>

            {status === "Cancelled" && order.status !== "Cancelled" ? (
              <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50/50 p-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="dispatchCancelReason">
                    Cancellation Reason <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="dispatchCancelReason"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="e.g. Client requested cancellation"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={issueRefund}
                    onChange={(e) => setIssueRefund(e.target.checked)}
                  />
                  <span>Mark payment as Refunded</span>
                </label>
              </div>
            ) : null}

            <Button
              type="button"
              className="w-full"
              disabled={
                updateOrder.isPending ||
                (status === "Cancelled" &&
                  order.status !== "Cancelled" &&
                  cancelReason.trim().length < 3)
              }
              onClick={() =>
                updateOrder.mutate({
                  id: order._id,
                  status,
                  trackingNumber,
                  ...(status === "Cancelled" && order.status !== "Cancelled"
                    ? {
                        cancelReason: cancelReason.trim(),
                        refund: issueRefund,
                        paymentStatus: issueRefund
                          ? "refunded"
                          : order.paymentStatus,
                      }
                    : {}),
                })
              }
            >
              {updateOrder.isPending ? "Saving Update..." : "Save Dispatch Update"}
            </Button>
          </CardContent>
        </Card>

        {/* Recipient & Line Items */}
        <Card className="lg:col-span-7">
          <CardHeader className="border-b pb-4">
            <CardTitle className="text-base">Delivery Dossier &amp; Commissioned Pieces</CardTitle>
            <CardDescription>
              Channel: <span className="capitalize">{order.orderChannel}</span> · Payment:{" "}
              <span className="capitalize">{order.paymentMethod.replace(/_/g, " ")}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 pt-5 text-sm">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 rounded-xl border bg-muted/20 p-3 text-xs">
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Recipient
                  </p>
                  <p className="mt-0.5 font-semibold text-foreground">
                    {order.customerName || "Client"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl border bg-muted/20 p-3 text-xs">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Phone / WhatsApp
                  </p>
                  <p className="mt-0.5 font-semibold text-foreground">
                    {order.phone || order.whatsappNumber || "—"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl border bg-muted/20 p-3 text-xs">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Email
                  </p>
                  <p className="mt-0.5 truncate font-semibold text-foreground">
                    {order.email}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl border bg-muted/20 p-3 text-xs">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Delivery Address
                  </p>
                  <p className="mt-0.5 font-semibold text-foreground">
                    {[order.address, order.city, order.state, order.country]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Order Items ({order.products.length})
              </p>
              {order.products.map((item, idx) => (
                <div
                  key={`${item._id}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border p-3"
                >
                  <div className="flex items-center gap-3">
                    {item.attachments?.[0] ? (
                      <img
                        src={item.attachments[0]}
                        alt={item.productName}
                        className="h-11 w-11 rounded-lg border object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground">
                        <Package className="h-4 w-4" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        Qty: {item.quantity}
                        {item.color ? ` · ${item.color}` : ""}
                        {item.size ? ` · ${item.size}` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold">
                    {formatCurrency(item.price * item.quantity, order.currency)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t pt-3 text-sm font-bold">
              <span>Order Total (incl. delivery)</span>
              <span className="font-serif text-lg text-brand-gold">
                {formatCurrency(order.amount, order.currency)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

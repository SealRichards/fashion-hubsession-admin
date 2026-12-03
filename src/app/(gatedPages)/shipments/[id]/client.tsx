"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Loader, PageHeader, StatusBadge } from "@/components/shared";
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

  useEffect(() => {
    if (order) {
      setStatus(order.status);
      setTrackingNumber(order.trackingNumber || "");
    }
  }, [order]);

  if (isLoading) return <Loader label="Loading shipment details..." />;
  if (!order) return null;

  const activeIdx = TIMELINE.indexOf(order.status);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Shipment ${formatShortId(order._id)}`}
        description={`Placed ${formatDateTime(order.createdAt)} · ${order.email}`}
        breadcrumbs={[
          { label: "Ecommerce", href: "/dashboard" },
          { label: "Shipments", href: "/shipments" },
          { label: formatShortId(order._id) },
        ]}
        actions={<StatusBadge status={order.status} />}
      />

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Fulfilment Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {TIMELINE.map((step, idx) => {
              const reached = activeIdx >= idx;
              return (
                <div
                  key={step}
                  className={`rounded-lg border p-3 text-center text-xs font-medium ${
                    reached
                      ? "border-brand-gold bg-brand-black text-brand-ivory"
                      : "bg-muted/30 text-muted-foreground"
                  }`}
                >
                  {step}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Update Dispatch &amp; Tracking</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="status">Order Status</Label>
              <NativeSelect
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as OrderStatus)}
              >
                {[...TIMELINE, "Cancelled"].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </NativeSelect>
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

            <Button
              type="button"
              className="w-full"
              disabled={updateOrder.isPending}
              onClick={() =>
                updateOrder.mutate({
                  id: order._id,
                  status,
                  trackingNumber,
                })
              }
            >
              {updateOrder.isPending ? "Saving..." : "Save Shipment Update"}
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Delivery Address &amp; Items</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-lg bg-muted/40 p-3 text-xs space-y-1">
              <p>
                <strong>Recipient:</strong> {order.customerName || order.email}
              </p>
              <p>
                <strong>Phone / WhatsApp:</strong> {order.phone || order.whatsappNumber || "—"}
              </p>
              <p>
                <strong>Address:</strong>{" "}
                {[order.address, order.city, order.state, order.country]
                  .filter(Boolean)
                  .join(", ") || "—"}
              </p>
            </div>

            <div className="space-y-2">
              {order.products.map((item, idx) => (
                <div
                  key={`${item._id}-${idx}`}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-xs text-muted-foreground">
                      Qty: {item.quantity} {item.color ? `· ${item.color}` : ""}{" "}
                      {item.size ? `· ${item.size}` : ""}
                    </p>
                  </div>
                  <span className="font-semibold">
                    {formatCurrency(item.price * item.quantity, order.currency)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


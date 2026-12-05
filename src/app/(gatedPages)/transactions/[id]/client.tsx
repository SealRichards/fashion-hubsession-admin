"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, StatusBadge } from "@/components/shared";
import { useOrderDetail, useUpdateOrderStatus } from "@/hooks";
import { formatCurrency, formatDateTime, formatShortId } from "@/utils/formatters";

export default function TransactionDetailClient({ id }: { id: string }) {
  const { data: order, isLoading } = useOrderDetail(id);
  const updateOrder = useUpdateOrderStatus();

  if (isLoading) return <TablePageSkeleton />;
  if (!order) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Transaction ${order.paystackReference || formatShortId(order._id)}`}
        description={`Order ${formatShortId(order._id)} · ${formatDateTime(order.createdAt)}`}
        breadcrumbs={[
          { label: "Payments", href: "/transactions" },
          { label: "Transactions", href: "/transactions" },
          { label: formatShortId(order._id) },
        ]}
        actions={<StatusBadge status={order.paymentStatus} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Payment Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(order.subtotal, order.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Discount ({order.discountCode || "None"})</span>
              <span>-{formatCurrency(order.discountAmount, order.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping Fee</span>
              <span>{formatCurrency(order.deliveryFee, order.currency)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 font-bold text-base">
              <span>Total Charged</span>
              <span className="text-brand-gold">
                {formatCurrency(order.amount, order.currency)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Gateway Metadata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <p>
              <strong>Provider:</strong> {order.paymentMethod}
            </p>
            <p>
              <strong>Reference:</strong>{" "}
              <span className="font-mono">{order.paystackReference || order.transactionRef}</span>
            </p>
            <p>
              <strong>Customer Email:</strong> {order.email}
            </p>
            <div className="flex gap-2 pt-2">
              {order.paymentStatus !== "completed" && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    updateOrder.mutate({
                      id: order._id,
                      paymentStatus: "completed",
                      status: "Payment Confirmed",
                    })
                  }
                >
                  Mark as Confirmed
                </Button>
              )}
              <Button asChild size="sm" variant="outline">
                <Link href={`/shipments/${order._id}`}>Open Shipment</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


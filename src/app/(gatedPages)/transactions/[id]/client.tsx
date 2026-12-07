"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Mail,
  Package,
  RefreshCw,
  Truck,
  UserCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { TablePageSkeleton } from "@/components/Skeletons";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, StatusBadge } from "@/components/shared";
import { useOrderDetail, useUpdateOrderStatus } from "@/hooks";
import { paymentRequests } from "@/lib/requests/payments";
import { formatCurrency, formatDateTime, formatShortId } from "@/utils/formatters";

export default function TransactionDetailClient({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const { data: order, isLoading } = useOrderDetail(id);
  const updateOrder = useUpdateOrderStatus();
  const [verifyingPaystack, setVerifyingPaystack] = useState(false);

  if (isLoading) return <TablePageSkeleton />;
  if (!order) return null;

  const gatewayRef = order.paystackReference || order.transactionRef || "";

  const handleVerifyPaystack = async () => {
    if (!gatewayRef) return;
    try {
      setVerifyingPaystack(true);
      await paymentRequests.verifyPaystack(gatewayRef);
      toast.success("Paystack transaction verified");
      queryClient.invalidateQueries({ queryKey: ["fh-admin-orders"] });
      queryClient.invalidateQueries({ queryKey: ["fh-admin-order", id] });
    } catch {
      queryClient.invalidateQueries({ queryKey: ["fh-admin-orders"] });
      queryClient.invalidateQueries({ queryKey: ["fh-admin-order", id] });
    } finally {
      setVerifyingPaystack(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Transaction ${order.paystackReference || formatShortId(order._id)}`}
        description={`Order ${formatShortId(order._id)} · ${formatDateTime(order.createdAt)}`}
        breadcrumbs={[
          { label: "Treasury & Storefront", href: "/dashboard" },
          { label: "Transactions", href: "/transactions" },
          { label: formatShortId(order._id) },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/transactions" className="gap-1.5">
                <ArrowLeft className="h-3.5 w-3.5" />
                All Transactions
              </Link>
            </Button>
            <StatusBadge status={order.paymentStatus} />
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="border-b pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <CreditCard className="h-4 w-4 text-brand-gold" />
              Payment &amp; Ledger Breakdown
            </CardTitle>
            <CardDescription>
              Itemized subtotal, promotional savings, and courier charges
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-5 text-sm">
            <div className="space-y-2.5">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">
                  {formatCurrency(order.subtotal, order.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Discount ({order.discountCode || "None"})
                </span>
                <span className="font-medium text-emerald-600">
                  -{formatCurrency(order.discountAmount, order.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping Fee</span>
                <span className="font-medium">
                  {formatCurrency(order.deliveryFee, order.currency)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-3 text-base font-bold">
                <span>Total Charged</span>
                <span className="font-serif text-xl text-brand-gold">
                  {formatCurrency(
                    Number(order.amount || 0) + Number(order.giftCardAmount || 0),
                    order.currency,
                  )}
                </span>
              </div>
            </div>

            {order.products.length > 0 ? (
              <div className="space-y-2 border-t pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Pieces Covered ({order.products.length})
                </p>
                {order.products.map((item, idx) => (
                  <div
                    key={`${item._id}-${idx}`}
                    className="flex items-center justify-between rounded-xl border bg-muted/20 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <Package className="h-3.5 w-3.5 text-brand-gold" />
                      <span className="font-medium">{item.productName}</span>
                      <span className="text-muted-foreground">×{item.quantity}</span>
                    </div>
                    <span className="font-semibold">
                      {formatCurrency(item.price * item.quantity, order.currency)}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="h-fit lg:col-span-5">
          <CardHeader className="border-b pb-4">
            <CardTitle className="text-base">Gateway &amp; Client Metadata</CardTitle>
            <CardDescription>Settlement channel and order controls</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-5 text-xs">
            <div className="rounded-xl border bg-muted/20 p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Provider &amp; Channel
              </p>
              <p className="mt-0.5 font-semibold capitalize text-foreground">
                {order.paymentMethod.replace(/_/g, " ")} · {order.orderChannel}
              </p>
            </div>

            <div className="rounded-xl border bg-muted/20 p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Gateway Reference
              </p>
              <p className="mt-0.5 font-mono font-semibold text-foreground">
                {order.paystackReference ||
                  order.transactionRef ||
                  formatShortId(order._id)}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                  <UserCheck className="h-3 w-3 text-brand-gold" />
                  Client
                </p>
                <p className="mt-0.5 font-semibold text-foreground">
                  {order.customerName || "Client"}
                </p>
              </div>
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                  <Mail className="h-3 w-3 text-brand-gold" />
                  Email
                </p>
                <p className="mt-0.5 truncate font-semibold text-foreground">
                  {order.email}
                </p>
              </div>
            </div>

            <div className="rounded-xl border bg-muted/20 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Amount Settled
                </span>
                <span className="font-semibold text-foreground">
                  {formatCurrency(order.paidAmount || 0, order.currency)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Order Status
                </span>
                <StatusBadge status={order.status} />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t pt-3">
              {gatewayRef &&
              order.paymentStatus !== "completed" &&
              order.paymentMethod.includes("paystack") ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={verifyingPaystack}
                  onClick={handleVerifyPaystack}
                  className="gap-1.5"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 text-brand-gold ${
                      verifyingPaystack ? "animate-spin" : ""
                    }`}
                  />
                  {verifyingPaystack ? "Verifying..." : "Verify with Paystack"}
                </Button>
              ) : null}
              {order.paymentStatus !== "completed" &&
              order.status !== "Cancelled" ? (
                <Button
                  type="button"
                  size="sm"
                  disabled={updateOrder.isPending}
                  onClick={() =>
                    updateOrder.mutate({
                      id: order._id,
                      paymentStatus: "completed",
                      status: "Payment Confirmed",
                    })
                  }
                  className="gap-1.5"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {updateOrder.isPending ? "Confirming..." : "Mark as Confirmed"}
                </Button>
              ) : null}
              {order.paymentStatus === "pending" ? (
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  disabled={updateOrder.isPending}
                  onClick={() =>
                    updateOrder.mutate({
                      id: order._id,
                      paymentStatus: "failed",
                    })
                  }
                  className="gap-1.5"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  {updateOrder.isPending ? "Updating..." : "Mark as Rejected"}
                </Button>
              ) : null}
              <Button asChild size="sm" variant="outline">
                <Link href={`/shipments/${order._id}`} className="gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-brand-gold" />
                  Open Dispatch
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

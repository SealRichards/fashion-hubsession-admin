"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Ban,
  ExternalLink,
  MapPin,
  Package,
  RotateCcw,
  ShoppingCart,
  X,
} from "lucide-react";
import { TablePageSkeleton } from "@/components/Skeletons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  EmptyState,
  PageHeader,
  SearchFilterBar,
  StatCard,
  StatusBadge,
  ViewModeToggle,
} from "@/components/shared";
import { useAdminOrders, useUpdateOrderStatus } from "@/hooks";
import { formatCurrency, formatDate, formatShortId } from "@/utils/formatters";
import type { Order, OrderStatus, ViewMode } from "@/types";

const ORDER_STATUSES: OrderStatus[] = [
  "Processing",
  "Payment Confirmed",
  "Handcrafting",
  "On the way",
  "Delivered",
  "Cancelled",
];

export default function OrdersClient() {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [issueRefund, setIssueRefund] = useState(true);

  const { data: orders = [], isLoading } = useAdminOrders();
  const updateStatus = useUpdateOrderStatus();

  const stats = useMemo(() => {
    const active = orders.filter(
      (o) => o.status !== "Delivered" && o.status !== "Cancelled",
    ).length;
    const cancelled = orders.filter((o) => o.status === "Cancelled").length;
    const settledRevenue = orders
      .filter((o) => o.paymentStatus === "completed")
      .reduce((sum, o) => sum + Number(o.paidAmount || o.amount), 0);
    return {
      total: orders.length,
      active,
      cancelled,
      settledRevenue,
    };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesSearch =
        !q ||
        o._id.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        (o.customerName || "").toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || o.status === statusFilter;
      const matchesChannel =
        channelFilter === "all" || o.orderChannel === channelFilter;
      return matchesSearch && matchesStatus && matchesChannel;
    });
  }, [orders, search, statusFilter, channelFilter]);

  const openCancelDialog = (order: Order) => {
    setCancelTarget(order);
    setCancelReason("");
    setIssueRefund(order.paymentStatus === "completed");
  };

  const handleStatusChange = (order: Order, nextStatus: OrderStatus) => {
    if (nextStatus === "Cancelled" && order.status !== "Cancelled") {
      openCancelDialog(order);
      return;
    }
    updateStatus.mutate({
      id: order._id,
      status: nextStatus,
    });
  };

  const handleConfirmCancelRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget || cancelReason.trim().length < 3) return;
    await updateStatus.mutateAsync({
      id: cancelTarget._id,
      status: "Cancelled",
      refund: issueRefund,
      paymentStatus: issueRefund ? "refunded" : cancelTarget.paymentStatus,
      cancelReason: cancelReason.trim(),
    });
    setCancelTarget(null);
    setCancelReason("");
  };

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Orders"
        description="Manage Paystack online orders, WhatsApp concierge orders, fulfilment stages, and cancellations/refunds."
        breadcrumbs={[
          { label: "Store Home", href: "/dashboard" },
          { label: "Client Orders" },
        ]}
        actions={<ViewModeToggle mode={viewMode} onChange={setViewMode} />}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Orders" value={stats.total} />
        <StatCard label="Active / In Fulfilment" value={stats.active} />
        <StatCard
          label="Settled Revenue"
          value={formatCurrency(stats.settledRevenue)}
        />
        <StatCard label="Cancelled / Refunded" value={stats.cancelled} />
      </div>

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search order ID, customer name, or email..."
      >
        <div className="w-44">
          <CustomSelect
            value={statusFilter}
            onValueChange={setStatusFilter}
            options={[
              { value: "all", label: "All Statuses" },
              ...ORDER_STATUSES.map((s) => ({ value: s, label: s })),
            ]}
          />
        </div>
        <div className="w-40">
          <CustomSelect
            value={channelFilter}
            onValueChange={setChannelFilter}
            options={[
              { value: "all", label: "All Channels" },
              { value: "online", label: "Paystack Online" },
              { value: "whatsapp", label: "WhatsApp" },
            ]}
          />
        </div>
      </SearchFilterBar>

      {filtered.length === 0 ? (
        <EmptyState
          title="No orders found"
          description="Customer orders will appear here once placed online or via WhatsApp."
        />
      ) : viewMode === "list" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Channel</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((order) => (
                  <tr key={order._id} className="transition hover:bg-muted/20">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold">
                      {formatShortId(order._id)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">
                        {order.customerName || "Customer"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.email}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 capitalize text-xs">
                      <Badge variant="outline" className="rounded-full text-[10px]">
                        {order.orderChannel}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="w-40">
                        <CustomSelect
                          value={order.status}
                          onValueChange={(val) =>
                            handleStatusChange(order, val as OrderStatus)
                          }
                          className="h-8 text-xs"
                          options={ORDER_STATUSES.map((s) => ({
                            value: s,
                            label: s,
                          }))}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold">
                      {formatCurrency(Number(order.amount || 0) + Number(order.giftCardAmount || 0), order.currency)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {order.status !== "Cancelled" &&
                        order.status !== "Delivered" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openCancelDialog(order)}
                            className="gap-1 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                            title="Cancel & Refund"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            <span className="hidden xl:inline">Cancel</span>
                          </Button>
                        ) : null}
                        <Button asChild size="sm" variant="outline">
                          <Link
                            href={`/shipments/${order._id}`}
                            className="gap-1.5"
                          >
                            <span>Details</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* Advanced Orders Cards Layout */
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((order) => {
            const totalQty = order.products.reduce(
              (sum, p) => sum + Number(p.quantity || 1),
              0,
            );
            const initials = (order.customerName || order.email || "C")
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() || "")
              .join("");

            return (
              <Card
                key={order._id}
                className="flex flex-col overflow-hidden border-border/80 transition hover:border-brand-gold/50 hover:shadow-md"
              >
                {/* Dark Executive Card Header */}
                <div className="flex items-center justify-between gap-3 bg-[#1A1816] px-5 py-4 text-brand-ivory">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-brand-gold/35 bg-brand-gold/15 text-brand-gold">
                      <ShoppingCart className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="font-mono text-sm font-bold tracking-wide">
                        {formatShortId(order._id)}
                      </p>
                      <p className="text-[10px] text-white/60">
                        {formatDate(order.createdAt)} ·{" "}
                        <span className="capitalize">{order.orderChannel}</span>
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-4">
                    {/* Customer & Destination */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-black text-xs font-bold text-brand-gold">
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {order.customerName || "Client"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {order.email}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
                        <MapPin className="h-2.5 w-2.5 text-brand-gold" />
                        {order.state || order.country || "Lagos"}
                      </span>
                    </div>

                    {/* Itemized Pieces Preview */}
                    <div className="space-y-2 rounded-xl border bg-muted/20 p-3">
                      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        <span>
                          Pieces ({totalQty} {totalQty === 1 ? "item" : "items"})
                        </span>
                        <span className="capitalize">
                          {order.paymentMethod.replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {order.products.slice(0, 2).map((item, idx) => (
                          <div
                            key={`${order._id}-${item._id}-${idx}`}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              {item.attachments?.[0] ? (
                                <img
                                  src={item.attachments[0]}
                                  alt={item.productName}
                                  className="h-8 w-8 shrink-0 rounded-lg border object-cover object-top"
                                />
                              ) : (
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground">
                                  <Package className="h-3.5 w-3.5" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="truncate font-medium text-foreground">
                                  {item.productName}
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                  Qty {item.quantity}
                                  {item.color ? ` · ${item.color}` : ""}
                                  {item.size ? ` · ${item.size}` : ""}
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 font-medium text-foreground">
                              {formatCurrency(
                                item.price * item.quantity,
                                order.currency,
                              )}
                            </span>
                          </div>
                        ))}
                        {order.products.length > 2 ? (
                          <p className="text-[11px] font-medium text-muted-foreground">
                            +{order.products.length - 2} additional piece(s)
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {/* Value & Payment Status */}
                    <div className="flex items-center justify-between rounded-xl border bg-card px-3.5 py-2.5">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          Order Total
                        </p>
                        <p className="font-serif text-lg font-bold text-brand-gold">
                          {formatCurrency(Number(order.amount || 0) + Number(order.giftCardAmount || 0), order.currency)}
                        </p>
                      </div>
                      <StatusBadge status={order.paymentStatus} />
                    </div>
                  </div>

                  {/* Interactive Controls */}
                  <div className="space-y-2.5 border-t pt-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <CustomSelect
                          value={order.status}
                          onValueChange={(val) =>
                            handleStatusChange(order, val as OrderStatus)
                          }
                          className="h-9 text-xs"
                          options={ORDER_STATUSES.map((s) => ({
                            value: s,
                            label: s,
                          }))}
                        />
                      </div>
                      <Button asChild size="sm" variant="outline">
                        <Link
                          href={`/shipments/${order._id}`}
                          className="gap-1.5"
                        >
                          <span>Manage</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>

                    {order.status !== "Cancelled" &&
                    order.status !== "Delivered" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => openCancelDialog(order)}
                        className="w-full gap-1.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Cancel &amp; Refund Order
                      </Button>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Cancel & Refund Confirmation Modal */}
      {cancelTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border bg-card shadow-2xl">
            <div className="flex items-center justify-between border-b bg-[#1A1816] px-5 py-4 text-brand-ivory">
              <div className="flex items-center gap-2">
                <Ban className="h-4 w-4 text-rose-400" />
                <h3 className="font-serif text-lg font-bold">
                  Cancel Order {formatShortId(cancelTarget._id)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmCancelRefund} className="space-y-4 p-5">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Cancelling this order will automatically restore product stock
                quantities, return any redeemed gift card credit, and notify{" "}
                <strong className="text-foreground">{cancelTarget.email}</strong>.
              </p>

              <div className="rounded-xl border bg-muted/30 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Order Amount</span>
                  <span className="font-bold text-foreground">
                    {formatCurrency(Number(cancelTarget.amount || 0) + Number(cancelTarget.giftCardAmount || 0), cancelTarget.currency)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-muted-foreground">Current Payment</span>
                  <StatusBadge status={cancelTarget.paymentStatus} />
                </div>
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border p-3 text-xs">
                <input
                  type="checkbox"
                  checked={issueRefund}
                  onChange={(e) => setIssueRefund(e.target.checked)}
                />
                <span>
                  Mark payment as <strong>Refunded</strong> (and trigger Paystack
                  refund if paid online)
                </span>
              </label>

              <div className="space-y-1.5">
                <Label htmlFor="cancelReason">
                  Cancellation Reason <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="cancelReason"
                  required
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="e.g. Client requested cancellation / out of stock"
                />
                {cancelReason.trim().length > 0 && cancelReason.trim().length < 3 ? (
                  <p className="text-[11px] text-destructive">
                    Please enter at least 3 characters for the cancellation reason.
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-end gap-2 border-t pt-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCancelTarget(null)}
                >
                  Keep Order
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={
                    updateStatus.isPending || cancelReason.trim().length < 3
                  }
                >
                  {updateStatus.isPending
                    ? "Processing..."
                    : issueRefund
                      ? "Cancel & Refund Order"
                      : "Cancel Order"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

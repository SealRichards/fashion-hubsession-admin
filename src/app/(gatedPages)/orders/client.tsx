"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import {
  EmptyState,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
  ViewModeToggle,
} from "@/components/shared";
import { useAdminOrders, useUpdateOrderStatus } from "@/hooks";
import { formatCurrency, formatDate, formatShortId } from "@/utils/formatters";
import type { OrderStatus, ViewMode } from "@/types";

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

  const { data: orders = [], isLoading } = useAdminOrders();
  const updateStatus = useUpdateOrderStatus();

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        !search ||
        o._id.toLowerCase().includes(search.toLowerCase()) ||
        o.email.toLowerCase().includes(search.toLowerCase()) ||
        (o.customerName || "").toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || o.status === statusFilter;
      const matchesChannel =
        channelFilter === "all" || o.orderChannel === channelFilter;
      return matchesSearch && matchesStatus && matchesChannel;
    });
  }, [orders, search, statusFilter, channelFilter]);

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Manage Paystack online orders and WhatsApp concierge orders."
        breadcrumbs={[
          { label: "Store Hone", href: "/dashboard" },
          { label: "Orders" },
        ]}
        actions={<ViewModeToggle mode={viewMode} onChange={setViewMode} />}
      />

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
        <Card>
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
                  <th className="px-4 py-3 font-medium text-right">Shipment</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((order) => (
                  <tr key={order._id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-semibold">
                      {formatShortId(order._id)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{order.customerName || "Customer"}</p>
                      <p className="text-xs text-muted-foreground">{order.email}</p>
                    </td>
                    <td className="px-4 py-3 capitalize text-xs">
                      {order.orderChannel}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="w-40">
                        <CustomSelect
                          value={order.status}
                          onValueChange={(val) =>
                            updateStatus.mutate({
                              id: order._id,
                              status: val as OrderStatus,
                            })
                          }
                          className="h-8 text-xs"
                          options={ORDER_STATUSES.map((s) => ({
                            value: s,
                            label: s,
                          }))}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {formatCurrency(order.amount, order.currency)}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/shipments/${order._id}`}>Details</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((order) => (
            <Card key={order._id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{formatShortId(order._id)}</span>
                  <StatusBadge status={order.status} />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {order.customerName || order.email}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {order.products.length} item(s) · {order.orderChannel} ·{" "}
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center justify-between border-t pt-3">
                  <span className="text-base font-bold text-brand-gold">
                    {formatCurrency(order.amount, order.currency)}
                  </span>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/shipments/${order._id}`}>Manage</Link>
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


"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, MapPin, PackageCheck, Truck } from "lucide-react";
import { TablePageSkeleton } from "@/components/Skeletons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  EmptyState,
  PageHeader,
  SearchFilterBar,
  StatCard,
  StatusBadge,
} from "@/components/shared";
import { useAdminOrders } from "@/hooks";
import { formatCurrency, formatDate, formatShortId } from "@/utils/formatters";

type DispatchFilter = "all" | "active" | "transit" | "delivered";

export default function ShipmentsClient() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<DispatchFilter>("all");
  const { data: orders = [], isLoading } = useAdminOrders();

  const stats = useMemo(() => {
    const inCrafting = orders.filter(
      (o) =>
        o.status === "Processing" ||
        o.status === "Payment Confirmed" ||
        o.status === "Handcrafting",
    ).length;
    const inTransit = orders.filter((o) => o.status === "On the way").length;
    const delivered = orders.filter((o) => o.status === "Delivered").length;
    return {
      total: orders.length,
      inCrafting,
      inTransit,
      delivered,
    };
  }, [orders]);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesTab =
        statusFilter === "all" ||
        (statusFilter === "active" &&
          (o.status === "Processing" ||
            o.status === "Payment Confirmed" ||
            o.status === "Handcrafting")) ||
        (statusFilter === "transit" && o.status === "On the way") ||
        (statusFilter === "delivered" && o.status === "Delivered");

      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        o._id.toLowerCase().includes(q) ||
        (o.customerName || "").toLowerCase().includes(q) ||
        (o.email || "").toLowerCase().includes(q) ||
        (o.trackingNumber || "").toLowerCase().includes(q) ||
        (o.state || "").toLowerCase().includes(q) ||
        (o.city || "").toLowerCase().includes(q);

      return matchesTab && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dispatch & Shipments"
        description="Coordinate artisan handcrafting milestones, courier tracking numbers, and global deliveries."
        breadcrumbs={[
          { label: "Store Home", href: "/dashboard" },
          { label: "Dispatch" },
        ]}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/shipping/add" className="gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-brand-gold" />
              Manage Delivery Zones
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Shipments" value={stats.total} />
        <StatCard label="Crafting & Prep" value={stats.inCrafting} />
        <StatCard label="Out for Delivery" value={stats.inTransit} />
        <StatCard label="Delivered" value={stats.delivered} />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as DispatchFilter)}
        >
          <TabsList>
            <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
            <TabsTrigger value="active">Crafting ({stats.inCrafting})</TabsTrigger>
            <TabsTrigger value="transit">In Transit ({stats.inTransit})</TabsTrigger>
            <TabsTrigger value="delivered">Delivered ({stats.delivered})</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="w-full sm:max-w-xs">
          <SearchFilterBar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search order ID, client, tracking, state..."
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No shipments match this view"
          description="Shipments are automatically queued here as clients complete checkout or WhatsApp orders."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Destination</th>
                  <th className="px-4 py-3 font-medium">Courier Tracking</th>
                  <th className="px-4 py-3 font-medium">Value</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                  <th className="px-4 py-3 font-medium text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((order) => (
                  <tr key={order._id} className="transition hover:bg-muted/20">
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold">
                        <Truck className="h-3.5 w-3.5 text-brand-gold" />
                        {formatShortId(order._id)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-foreground">
                        {order.customerName || "Client"}
                      </p>
                      <p className="text-muted-foreground">{order.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {[order.city, order.state, order.country]
                        .filter(Boolean)
                        .join(", ") || "Lagos, Nigeria"}
                    </td>
                    <td className="px-4 py-3.5">
                      {order.trackingNumber ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
                          <PackageCheck className="h-3 w-3 text-brand-gold" />
                          {order.trackingNumber}
                        </span>
                      ) : (
                        <span className="text-xs italic text-muted-foreground">
                          Pending assignment
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold">
                      {formatCurrency(order.amount, order.currency)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatDate(order.updatedAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/shipments/${order._id}`} className="gap-1.5">
                          <span>Dispatch</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

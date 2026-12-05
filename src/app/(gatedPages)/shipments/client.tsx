"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  EmptyState,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
} from "@/components/shared";
import { useAdminOrders } from "@/hooks";
import { formatDate, formatShortId } from "@/utils/formatters";

export default function ShipmentsClient() {
  const [search, setSearch] = useState("");
  const { data: orders = [], isLoading } = useAdminOrders();

  const filtered = useMemo(() => {
    return orders.filter(
      (o) =>
        !search ||
        o._id.toLowerCase().includes(search.toLowerCase()) ||
        (o.trackingNumber || "").toLowerCase().includes(search.toLowerCase()) ||
        (o.state || "").toLowerCase().includes(search.toLowerCase()),
    );
  }, [orders, search]);

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shipments"
        description="Track dispatch status, courier tracking numbers, and delivery destinations."
        breadcrumbs={[
          { label: "Store Hone", href: "/dashboard" },
          { label: "Shipments" },
        ]}
        actions={
          <Button asChild variant="outline">
            <Link href="/shipping/add">+ Add Shipping Zone</Link>
          </Button>
        }
      />

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search order ID, tracking number, or state..."
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No shipments found"
          description="Shipments are automatically created when customers place orders."
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Destination</th>
                  <th className="px-4 py-3 font-medium">Tracking #</th>
                  <th className="px-4 py-3 font-medium">Fulfilment Status</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                  <th className="px-4 py-3 font-medium text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((order) => (
                  <tr key={order._id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-semibold">
                      {formatShortId(order._id)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {[order.city, order.state, order.country].filter(Boolean).join(", ") ||
                        "Lagos, Nigeria"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {order.trackingNumber || "Pending assignment"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(order.updatedAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/shipments/${order._id}`}>View Shipment</Link>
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


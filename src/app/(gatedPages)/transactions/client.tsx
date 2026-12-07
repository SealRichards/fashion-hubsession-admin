"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CreditCard, ExternalLink, Wallet } from "lucide-react";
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
import { useAdminOrders, usePaymentConfig } from "@/hooks";
import { formatCurrency, formatDateTime, formatShortId } from "@/utils/formatters";

type TxFilter = "all" | "completed" | "pending" | "other";

export default function TransactionsClient() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TxFilter>("all");
  const { data: orders = [], isLoading } = useAdminOrders();
  const { data: paymentConfig } = usePaymentConfig();

  const stats = useMemo(() => {
    const completed = orders.filter((o) => o.paymentStatus === "completed");
    const pending = orders.filter((o) => o.paymentStatus === "pending");
    const other = orders.filter(
      (o) => o.paymentStatus !== "completed" && o.paymentStatus !== "pending",
    );
    const settledVolume = completed.reduce(
      (sum, o) => sum + Number(o.paidAmount || o.amount),
      0,
    );
    const pendingVolume = pending.reduce((sum, o) => sum + Number(o.amount), 0);

    return {
      completedCount: completed.length,
      pendingCount: pending.length,
      otherCount: other.length,
      settledVolume,
      pendingVolume,
    };
  }, [orders]);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesTab =
        statusFilter === "all" ||
        (statusFilter === "completed" && o.paymentStatus === "completed") ||
        (statusFilter === "pending" && o.paymentStatus === "pending") ||
        (statusFilter === "other" &&
          o.paymentStatus !== "completed" &&
          o.paymentStatus !== "pending");

      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (o.paystackReference || o.transactionRef || "")
          .toLowerCase()
          .includes(q) ||
        o.email.toLowerCase().includes(q) ||
        (o.customerName || "").toLowerCase().includes(q) ||
        o._id.toLowerCase().includes(q);

      return matchesTab && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions & Settlements"
        description="Monitor Paystack payment references, automated webhook confirmations, and gift card redemptions."
        breadcrumbs={[
          { label: "Treasury & Storefront", href: "/dashboard" },
          { label: "Transactions" },
        ]}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/settings" className="gap-1.5">
              <Wallet className="h-3.5 w-3.5 text-brand-gold" />
              Gateway Settings
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Gateway Provider"
          value="Paystack (NGN)"
          delta={paymentConfig?.isConfigured ? "Live Keys Active" : "Awaiting Keys"}
          trend={paymentConfig?.isConfigured ? "up" : "neutral"}
          subtext=""
        />
        <StatCard
          label="Settled Volume"
          value={formatCurrency(stats.settledVolume)}
        />
        <StatCard
          label="Pending Settlement"
          value={formatCurrency(stats.pendingVolume)}
        />
        <StatCard label="Total Transactions" value={orders.length} />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as TxFilter)}
        >
          <TabsList>
            <TabsTrigger value="all">All ({orders.length})</TabsTrigger>
            <TabsTrigger value="completed">
              Settled ({stats.completedCount})
            </TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({stats.pendingCount})
            </TabsTrigger>
            <TabsTrigger value="other">
              Failed / Refunded ({stats.otherCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="w-full sm:max-w-xs">
          <SearchFilterBar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search reference, customer name or email..."
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description="Payment transactions will appear here once clients complete checkout."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Method &amp; Channel</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                  <th className="px-4 py-3 font-medium text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((order) => (
                  <tr key={order._id} className="transition hover:bg-muted/20">
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold">
                        <CreditCard className="h-3.5 w-3.5 text-brand-gold" />
                        {order.paystackReference ||
                          order.transactionRef ||
                          formatShortId(order._id)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-foreground">
                        {order.customerName || "Client"}
                      </p>
                      <p className="text-muted-foreground">{order.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <span className="capitalize font-medium text-foreground">
                        {order.paymentMethod.replace(/_/g, " ")}
                      </span>
                      <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase text-muted-foreground">
                        {order.orderChannel}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold">
                      {formatCurrency(
                        Number(order.amount || 0) + Number(order.giftCardAmount || 0),
                        order.currency,
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link
                          href={`/transactions/${order._id}`}
                          className="gap-1.5"
                        >
                          <span>Detail</span>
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

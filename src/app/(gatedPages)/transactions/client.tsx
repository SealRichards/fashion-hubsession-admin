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
  StatCard,
  StatusBadge,
} from "@/components/shared";
import { useAdminOrders, usePaymentConfig } from "@/hooks";
import { formatCurrency, formatDateTime, formatShortId } from "@/utils/formatters";

export default function TransactionsClient() {
  const [search, setSearch] = useState("");
  const { data: orders = [], isLoading } = useAdminOrders();
  const { data: paymentConfig } = usePaymentConfig();

  const filtered = useMemo(() => {
    return orders.filter(
      (o) =>
        !search ||
        (o.paystackReference || o.transactionRef || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        o.email.toLowerCase().includes(search.toLowerCase()),
    );
  }, [orders, search]);

  if (isLoading) return <TablePageSkeleton />;

  const completedTotal = orders
    .filter((o) => o.paymentStatus === "completed")
    .reduce((sum, o) => sum + Number(o.paidAmount || o.amount), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Monitor Paystack payment references, webhook confirmations, and WhatsApp orders."
        breadcrumbs={[
          { label: "Payments", href: "/transactions" },
          { label: "Transactions" },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Gateway Provider"
          value="Paystack (NGN)"
          delta={paymentConfig?.isConfigured ? "Live Keys Active" : "Awaiting Keys"}
          trend={paymentConfig?.isConfigured ? "up" : "neutral"}
          subtext=""
        />
        <StatCard
          label="Settled Volume"
          value={formatCurrency(completedTotal)}
        />
        <StatCard label="Total Transactions" value={orders.length} />
      </div>

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search Paystack reference or customer email..."
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description="Payment transactions will appear here once orders are created."
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                  <th className="px-4 py-3 font-medium text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((order) => (
                  <tr key={order._id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">
                      {order.paystackReference || order.transactionRef || formatShortId(order._id)}
                    </td>
                    <td className="px-4 py-3 text-xs">{order.email}</td>
                    <td className="px-4 py-3 capitalize text-xs">{order.paymentMethod}</td>
                    <td className="px-4 py-3 font-semibold">
                      {formatCurrency(order.amount, order.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/transactions/${order._id}`}>Detail</Link>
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


"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, StatCard, StatusBadge } from "@/components/shared";
import { useAdminCustomers } from "@/hooks";
import { formatCurrency, formatDate, formatShortId } from "@/utils/formatters";

export default function CustomerDetailClient({ id }: { id: string }) {
  const { data: customers = [], isLoading } = useAdminCustomers();
  if (isLoading) return <TablePageSkeleton />;

  const customer = customers.find((c) => c._id === id);
  if (!customer) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-muted-foreground">Customer not found.</p>
        <Button asChild className="mt-4">
          <Link href="/customers">Back to Customers</Link>
        </Button>
      </div>
    );
  }

  const totalSpent = (customer.orders ?? []).reduce(
    (sum, o) => sum + Number(o.amount || 0),
    0,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${customer.firstName} ${customer.lastName}`}
        description={customer.email}
        breadcrumbs={[
          { label: "Store Home", href: "/dashboard" },
          { label: "Customers", href: "/customers" },
          { label: `${customer.firstName} ${customer.lastName}` },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Orders" value={customer.orderCount} />
        <StatCard label="Lifetime Spend" value={formatCurrency(totalSpent)} />
        <StatCard label="Wishlist Items" value={customer.wishlistCount} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Contact &amp; Address</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <strong>Phone:</strong> {customer.phoneNumber || "—"}
            </p>
            <p>
              <strong>Address:</strong> {customer.address || "—"}
            </p>
            <p>
              <strong>Verified:</strong> {customer.isVerified ? "Yes" : "No"}
            </p>
            <p>
              <strong>Joined:</strong> {formatDate(customer.createdAt)}
            </p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>Order History</CardTitle>
          </CardHeader>
          <CardContent>
            {(customer.orders ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders placed yet.</p>
            ) : (
              <div className="space-y-3">
                {(customer.orders ?? []).map((order) => (
                  <div
                    key={order._id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-semibold">{formatShortId(order._id)}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(order.createdAt)} · {order.orderChannel}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={order.status} />
                      <span className="font-semibold">
                        {formatCurrency(order.amount, order.currency)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


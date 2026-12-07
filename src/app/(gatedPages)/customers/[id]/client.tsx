"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  Package,
  Phone,
  Shield,
  ShoppingBag,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { TablePageSkeleton } from "@/components/Skeletons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader, StatCard, StatusBadge } from "@/components/shared";
import { useAdminCustomers } from "@/hooks";
import { formatCurrency, formatDate, formatShortId } from "@/utils/formatters";

export default function CustomerDetailClient({ id }: { id: string }) {
  const { data: customers = [], isLoading } = useAdminCustomers();
  if (isLoading) return <TablePageSkeleton />;

  const customer = customers.find((c) => c._id === id);
  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card py-16 text-center">
        <UserCheck className="h-8 w-8 text-muted-foreground" />
        <p className="mt-3 font-serif text-lg font-semibold">Client not found</p>
        <p className="mt-1 text-xs text-muted-foreground">
          The requested client profile may have been removed or is unavailable.
        </p>
        <Button asChild className="mt-5" size="sm">
          <Link href="/customers" className="gap-1.5">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Clients
          </Link>
        </Button>
      </div>
    );
  }

  const orders = customer.orders ?? [];
  const totalSpent = orders.reduce(
    (sum, o) => sum + Number(o.amount || 0) + Number(o.giftCardAmount || 0),
    0,
  );
  const averageOrderValue = orders.length > 0 ? totalSpent / orders.length : 0;
  const completedOrders = orders.filter(
    (o) => o.paymentStatus === "completed" || o.status === "Delivered",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${customer.firstName} ${customer.lastName}`}
        description={customer.email}
        breadcrumbs={[
          { label: "Store Home", href: "/dashboard" },
          { label: "Clients", href: "/customers" },
          { label: `${customer.firstName} ${customer.lastName}` },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/customers" className="gap-1.5">
                <ArrowLeft className="h-3.5 w-3.5" />
                All Clients
              </Link>
            </Button>
            <Button asChild size="sm">
              <a href={`mailto:${customer.email}`} className="gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                Email Client
              </a>
            </Button>
          </div>
        }
      />

      {/* Executive Client Identity Banner */}
      <Card className="overflow-hidden border-border/80">
        <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-brand-gold/50 bg-brand-black text-lg font-bold text-brand-gold shadow-sm">
              {customer.avatar?.url ? (
                <img
                  src={customer.avatar.url}
                  alt={`${customer.firstName} ${customer.lastName}`}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <span>
                  {customer.firstName?.[0]}
                  {customer.lastName?.[0]}
                </span>
              )}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-2xl font-bold tracking-tight">
                  {customer.firstName} {customer.lastName}
                </h2>
                <Badge
                  variant={customer.isVerified ? "default" : "secondary"}
                  className="gap-1 rounded-full text-[10px] uppercase tracking-wider"
                >
                  {customer.isVerified ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 text-brand-gold" />
                      Verified Client
                    </>
                  ) : (
                    "Unverified"
                  )}
                </Badge>
                <Badge
                  variant="outline"
                  className="rounded-full text-[10px] uppercase tracking-wider"
                >
                  {customer.role === "admin" ? "Administrator" : "Storefront Client"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Client ID:{" "}
                <span className="font-mono font-medium text-foreground">
                  {formatShortId(customer._id)}
                </span>{" "}
                · Member since {formatDate(customer.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="rounded-xl border bg-muted/30 px-4 py-2.5">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Completed Orders
              </p>
              <p className="mt-0.5 font-semibold text-foreground">
                {completedOrders} of {orders.length}
              </p>
            </div>
            <div className="rounded-xl border bg-muted/30 px-4 py-2.5">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Account Tier
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 font-semibold text-foreground">
                <Sparkles className="h-3 w-3 text-brand-gold" />
                {totalSpent >= 500000
                  ? "VIP Collector"
                  : orders.length > 0
                    ? "Active Patron"
                    : "Registered"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Orders" value={customer.orderCount} />
        <StatCard label="Lifetime Spend" value={formatCurrency(totalSpent)} />
        <StatCard
          label="Average Order Value"
          value={formatCurrency(averageOrderValue)}
        />
        <StatCard label="Wishlist Items" value={customer.wishlistCount} />
      </div>

      {/* Contact Dossier + Order History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="h-fit lg:col-span-4">
          <CardHeader className="border-b pb-4">
            <CardTitle className="text-base">Contact &amp; Delivery Dossier</CardTitle>
            <CardDescription>
              Saved client profile &amp; verification details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-5 text-xs">
            <div className="flex items-start gap-3 rounded-xl border bg-muted/20 p-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Email Address
                </p>
                <p className="mt-0.5 truncate font-medium text-foreground">
                  {customer.email}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border bg-muted/20 p-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Phone / WhatsApp
                </p>
                <p className="mt-0.5 font-medium text-foreground">
                  {customer.phoneNumber || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border bg-muted/20 p-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Delivery Address
                </p>
                <p className="mt-0.5 leading-relaxed font-medium text-foreground">
                  {customer.address || "No default delivery address saved"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="rounded-xl border bg-muted/20 p-3">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                  <Shield className="h-3 w-3 text-brand-gold" />
                  Verified
                </div>
                <p className="mt-1 font-semibold text-foreground">
                  {customer.isVerified ? "Yes" : "Pending"}
                </p>
              </div>
              <div className="rounded-xl border bg-muted/20 p-3">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                  <Calendar className="h-3 w-3 text-brand-gold" />
                  Joined
                </div>
                <p className="mt-1 font-semibold text-foreground">
                  {formatDate(customer.createdAt)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <div>
              <CardTitle className="text-base">Order History</CardTitle>
              <CardDescription>
                {orders.length} {orders.length === 1 ? "order" : "orders"} recorded
                for this client
              </CardDescription>
            </div>
            <Badge variant="secondary" className="rounded-full">
              {orders.length} Total
            </Badge>
          </CardHeader>
          <CardContent className="pt-5">
            {orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center">
                <ShoppingBag className="h-8 w-8 text-muted-foreground/60" />
                <p className="mt-3 text-sm font-semibold">No orders placed yet</p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  When {customer.firstName} completes a purchase via Paystack or
                  WhatsApp Concierge, it will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => {
                  const itemCount = (order.products ?? []).reduce(
                    (sum, item) => sum + Number(item.quantity || 1),
                    0,
                  );
                  return (
                    <div
                      key={order._id}
                      className="flex flex-col gap-3 rounded-xl border bg-card p-4 transition hover:border-brand-gold/50 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold">
                            <Package className="h-3.5 w-3.5 text-brand-gold" />
                            {formatShortId(order._id)}
                          </span>
                          <StatusBadge status={order.status} />
                          <StatusBadge status={order.paymentStatus} />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(order.createdAt)} · {order.orderChannel} ·{" "}
                          {order.paymentMethod.replace(/_/g, " ")} · {itemCount}{" "}
                          {itemCount === 1 ? "piece" : "pieces"}
                          {order.trackingNumber
                            ? ` · Tracking: ${order.trackingNumber}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <div className="text-left sm:text-right">
                          <p className="font-serif text-base font-bold text-foreground">
                            {formatCurrency(order.amount, order.currency)}
                          </p>
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            {order.currency}
                          </p>
                        </div>
                        <Button asChild size="sm" variant="outline">
                          <Link
                            href={`/shipments/${order._id}`}
                            className="gap-1.5"
                          >
                            <span>Inspect</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

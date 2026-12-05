"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard, PageHeader } from "@/components/shared";
import { DashboardSkeleton } from "@/components/Skeletons";
import { useAdminCustomers, useAdminOrders, useAdminProducts } from "@/hooks";
import { formatCurrency } from "@/utils/formatters";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function DashboardClient() {
  const { data: orders = [], isLoading: loadingOrders } = useAdminOrders();
  const { data: customers = [], isLoading: loadingCustomers } = useAdminCustomers();
  const { data: products = [], isLoading: loadingProducts } = useAdminProducts();

  const metrics = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.paymentStatus === "completed" || o.status !== "Cancelled")
      .reduce((acc, o) => acc + Number(o.amount || 0), 0);

    const paidOrders = orders.filter((o) => o.paymentStatus === "completed").length;
    const conversionRate =
      orders.length > 0 ? ((paidOrders / orders.length) * 100).toFixed(1) : "0.0";

    const activeCustomers = customers.filter((c) => c.isVerified).length;
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const newCustomers = customers.filter(
      (c) => new Date(c.createdAt).getTime() >= thirtyDaysAgo,
    ).length;

    const ordersByUser = new Map<string, number>();
    for (const o of orders) {
      const uid = typeof o.user === "string" ? o.user : o.user?._id || o.email;
      if (uid) ordersByUser.set(uid, (ordersByUser.get(uid) ?? 0) + 1);
    }
    const orderingUsers = ordersByUser.size;
    const repeatUsers = Array.from(ordersByUser.values()).filter((c) => c > 1).length;
    const retentionRate =
      orderingUsers > 0 ? Math.round((repeatUsers / orderingUsers) * 100) : 0;

    const now = new Date();
    const weeklyCustomers = Array.from({ length: 7 }).map((_, offset) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (6 - offset));
      const dayLabel = WEEKDAYS[d.getDay()] ?? "Day";
      const count = customers.filter((c) => {
        const cd = new Date(c.createdAt);
        return (
          cd.getFullYear() === d.getFullYear() &&
          cd.getMonth() === d.getMonth() &&
          cd.getDate() === d.getDate()
        );
      }).length;
      return { day: dayLabel, count };
    });

    const monthlyRevenue = MONTHS.map((month, idx) => {
      const monthOrders = orders.filter(
        (o) => new Date(o.createdAt).getMonth() === idx,
      );
      const rev = monthOrders.reduce((s, o) => s + Number(o.amount || 0), 0);
      return { month, revenue: rev, orders: monthOrders.length };
    });

    const onlineCount = orders.filter((o) => o.orderChannel === "online").length;
    const whatsappCount = orders.filter((o) => o.orderChannel === "whatsapp").length;

    return {
      totalRevenue,
      paidOrders,
      conversionRate,
      totalOrders: orders.length,
      activeCustomers,
      newCustomers,
      retentionRate,
      repeatUsers,
      orderingUsers,
      weeklyCustomers,
      monthlyRevenue,
      onlineCount,
      whatsappCount,
      totalProducts: products.length,
    };
  }, [orders, customers, products]);

  if (loadingOrders || loadingCustomers || loadingProducts) {
    return <DashboardSkeleton />;
  }

  const peakMonthIndex = metrics.monthlyRevenue.reduce(
    (best, item, idx, arr) => (item.revenue > (arr[best]?.revenue ?? 0) ? idx : best),
    0,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fashion Hubsession Admin Dashboard"
        description="Real-time overview of Fashion Hubsession sales, handcrafted inventory, Paystack & WhatsApp orders."
        breadcrumbs={[{ label: "Store Home" }, { label: "Dashboard" }]}
        actions={
          <Button asChild>
            <Link href="/products/add">+ Add Product</Link>
          </Button>
        }
      />

      {/* Top 5 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(metrics.totalRevenue)}
          delta={`${metrics.paidOrders} paid`}
          trend="up"
        />
        <StatCard
          label="Payment Conversion"
          value={`${metrics.conversionRate}%`}
          delta={`${metrics.paidOrders}/${metrics.totalOrders || 0}`}
          trend="up"
        />
        <StatCard
          label="Total Orders"
          value={metrics.totalOrders}
          delta={`${metrics.onlineCount} online`}
          trend="up"
        />
        <StatCard
          label="Active Customers"
          value={metrics.activeCustomers}
          delta={`of ${customers.length} total`}
          trend="up"
        />
        <StatCard
          label="New Customers (30d)"
          value={metrics.newCustomers}
          delta="last 30 days"
          trend="up"
        />
      </div>

      {/* Middle Row: Sales Revenue Bar Chart + Total Customers Breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Sales Revenue</p>
              <CardTitle className="mt-1 text-2xl font-bold">
                {formatCurrency(metrics.totalRevenue)}
              </CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Live revenue across all 12 months
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <span className="rounded-md border px-2 py-1 text-muted-foreground">
                Paystack: <strong className="text-foreground">{metrics.onlineCount}</strong>
              </span>
              <span className="rounded-md border px-2 py-1 text-muted-foreground">
                WhatsApp: <strong className="text-foreground">{metrics.whatsappCount}</strong>
              </span>
              <span className="rounded-md border px-2 py-1 text-muted-foreground">
                Catalog: <strong className="text-foreground">{metrics.totalProducts}</strong>
              </span>
            </div>
          </CardHeader>
          <CardContent className="h-[260px] pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.monthlyRevenue}>
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  stroke="#888888"
                />
                <YAxis hide />
                <Tooltip
                  formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e5dfd3",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                  {metrics.monthlyRevenue.map((entry, idx) => (
                    <Cell
                      key={entry.month}
                      fill={idx === peakMonthIndex ? "#0B0B0B" : "#E5DFD3"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total Customers</p>
              <CardTitle className="mt-1 text-2xl font-bold">{customers.length}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                {metrics.newCustomers} joined in last 30 days
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/customers">Details</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 pt-2">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Online Paystack</span>
                <span className="font-semibold">{metrics.onlineCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">WhatsApp Concierge</span>
                <span className="font-semibold">{metrics.whatsappCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Verified Accounts</span>
                <span className="font-semibold">{metrics.activeCustomers}</span>
              </div>
            </div>
            <div className="h-[130px] pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.weeklyCustomers}>
                  <defs>
                    <linearGradient id="fhCustomerGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C6A15B" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#C6A15B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={10} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#0B0B0B"
                    strokeWidth={1.75}
                    fill="url(#fhCustomerGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Dynamic Customer Retention + Monthly Order Volume */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Customer Retention</p>
              <CardTitle className="mt-1 text-2xl font-bold">{metrics.retentionRate}%</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                {metrics.repeatUsers} repeat of {metrics.orderingUsers} ordering clients
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/activity-logs">Details</Link>
            </Button>
          </CardHeader>
          <CardContent className="h-[220px] pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.weeklyCustomers}>
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis allowDecimals={false} hide />
                <Tooltip />
                <Bar dataKey="count" name="New Signups" fill="#0B0B0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Monthly Order Volume</p>
              <CardTitle className="mt-1 text-2xl font-bold">
                {metrics.totalOrders} Orders
              </CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Across Aso-oke, Leather &amp; Velvet collections
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/orders">View Orders</Link>
            </Button>
          </CardHeader>
          <CardContent className="h-[220px] pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.monthlyRevenue}>
                <defs>
                  <linearGradient id="fhOrdersGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0B0B0B" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0B0B0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="orders"
                  stroke="#0B0B0B"
                  strokeWidth={2}
                  fill="url(#fhOrdersGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


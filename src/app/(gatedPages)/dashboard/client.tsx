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
import { StatCard, Loader, PageHeader } from "@/components/shared";
import { useAdminCustomers, useAdminOrders, useAdminProducts } from "@/hooks";
import { formatCurrency } from "@/utils/formatters";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const RETENTION_MATRIX = [
  [100, 74, 58, 49, 41, 34, 24],
  [100, 68, 52, 43, 35, 29, 0],
  [100, 64, 49, 39, 31, 0, 0],
  [100, 61, 46, 36, 0, 0, 0],
  [100, 57, 42, 0, 0, 0, 0],
  [100, 53, 0, 0, 0, 0, 0],
  [100, 0, 0, 0, 0, 0, 0],
];

const WEEKLY_CUSTOMER_SPARK = [
  { day: "Mon", count: 14 },
  { day: "Tue", count: 18 },
  { day: "Wed", count: 15 },
  { day: "Thu", count: 24 },
  { day: "Fri", count: 19 },
  { day: "Sat", count: 26 },
  { day: "Sun", count: 28 },
];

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
      conversionRate,
      totalOrders: orders.length,
      activeCustomers,
      newCustomers,
      monthlyRevenue,
      onlineCount,
      whatsappCount,
      totalProducts: products.length,
    };
  }, [orders, customers, products]);

  if (loadingOrders || loadingCustomers || loadingProducts) {
    return <Loader label="Loading Fashion Hubsession analytics..." />;
  }

  const peakMonthIndex = metrics.monthlyRevenue.reduce(
    (best, item, idx, arr) => (item.revenue > (arr[best]?.revenue ?? 0) ? idx : best),
    0,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ecommerce Dashboard"
        description="Real-time overview of Fashion Hubsession sales, handcrafted inventory, Paystack & WhatsApp orders."
        breadcrumbs={[{ label: "Ecommerce" }, { label: "Dashboard" }]}
        actions={
          <Button asChild>
            <Link href="/products/add">+ Add Product</Link>
          </Button>
        }
      />

      {/* Top 5 KPI Cards (matching dashboard-8) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(metrics.totalRevenue)}
          delta="+12.4%"
          trend="up"
        />
        <StatCard
          label="Payment Conversion"
          value={`${metrics.conversionRate}%`}
          delta="+4.2%"
          trend="up"
        />
        <StatCard
          label="Total Orders"
          value={metrics.totalOrders}
          delta="+25%"
          trend="up"
        />
        <StatCard
          label="Active Customers"
          value={metrics.activeCustomers}
          delta="+18%"
          trend="up"
        />
        <StatCard
          label="New Customers (30d)"
          value={metrics.newCustomers}
          delta="+15%"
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
              <p className="mt-1 text-xs text-emerald-600 font-medium">
                +8.2% ↗ <span className="text-muted-foreground font-normal">vs Last month</span>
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
              <p className="mt-1 text-xs text-emerald-600 font-medium">
                +2.9% ↗ <span className="text-muted-foreground font-normal">vs Last week</span>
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
                <AreaChart data={WEEKLY_CUSTOMER_SPARK}>
                  <defs>
                    <linearGradient id="fhCustomerGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C6A15B" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#C6A15B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={10} />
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

      {/* Bottom Row: User Retention Cohort + Store Activity Trend */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Customer Retention</p>
              <CardTitle className="mt-1 text-2xl font-bold">24%</CardTitle>
              <p className="mt-1 text-xs text-emerald-600 font-medium">+2.8% ↗</p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/activity-logs">Details</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {RETENTION_MATRIX.map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-7 gap-1">
                  {row.map((val, cIdx) => (
                    <div
                      key={cIdx}
                      className="h-6 rounded-sm transition-opacity"
                      style={{
                        backgroundColor:
                          val === 0
                            ? "transparent"
                            : val >= 70
                              ? "#0B0B0B"
                              : val >= 50
                                ? "#4B463F"
                                : val >= 35
                                  ? "#A58B72"
                                  : "#C6A15B",
                        opacity: val === 0 ? 0 : 0.88,
                      }}
                      title={val > 0 ? `${val}% retained` : ""}
                    />
                  ))}
                </div>
              ))}
              <div className="grid grid-cols-7 gap-1 pt-1 text-center text-[10px] text-muted-foreground">
                {[1, 2, 3, 4, 5, 6, 7].map((wk) => (
                  <span key={wk}>{wk}</span>
                ))}
              </div>
            </div>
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


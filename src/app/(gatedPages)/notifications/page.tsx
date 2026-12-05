"use client";

import React, { useMemo, useState } from "react";
import { Bell, CheckCheck, Megaphone, Send } from "lucide-react";
import { TablePageSkeleton } from "@/components/Skeletons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, PageHeader, StatCard, StatusBadge } from "@/components/shared";
import {
  useBroadcastNotification,
  useMarkAllNotificationsRead,
  useNotifications,
} from "@/hooks";
import { formatDateTime } from "@/utils/formatters";

type AlertFilter = "all" | "unread" | "read";

export default function NotificationsPage() {
  const { data: notifications = [], isLoading } = useNotifications();
  const markAllRead = useMarkAllNotificationsRead();
  const broadcast = useBroadcastNotification();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState<AlertFilter>("all");

  const stats = useMemo(() => {
    const unread = notifications.filter((n) => !n.read).length;
    const read = notifications.filter((n) => n.read).length;
    return {
      total: notifications.length,
      unread,
      read,
    };
  }, [notifications]);

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === "unread") return !n.read;
      if (filter === "read") return n.read;
      return true;
    });
  }, [filter, notifications]);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    await broadcast.mutateAsync({
      title,
      description,
      type: "system",
      onClick: "/shop",
    });
    setTitle("");
    setDescription("");
  };

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Studio Alerts & Broadcasts"
        description="Monitor stock alerts, client orders, and broadcast live announcements to client accounts."
        breadcrumbs={[
          { label: "Editorial & Concierge", href: "/dashboard" },
          { label: "Studio Alerts" },
        ]}
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending || stats.unread === 0}
          >
            <CheckCheck className="mr-1.5 h-4 w-4" />
            Mark All Read
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Alerts" value={stats.total} />
        <StatCard label="Unread Alerts" value={stats.unread} />
        <StatCard label="Reviewed Alerts" value={stats.read} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="h-fit lg:col-span-5">
          <CardHeader className="border-b pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Megaphone className="h-4 w-4 text-brand-gold" />
              Broadcast to Client Accounts
            </CardTitle>
            <CardDescription>
              Push an announcement straight to every registered user’s Alerts tab
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleBroadcast} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="New Aso-Oke Capsule Live!"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description">Message</Label>
                <Textarea
                  id="description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explore our newly handcrafted velvet & Aso-oke pieces."
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={
                  broadcast.isPending || !title.trim() || !description.trim()
                }
              >
                <Send className="mr-1.5 h-4 w-4" />
                {broadcast.isPending ? "Broadcasting..." : "Send Broadcast"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Bell className="h-4 w-4 text-brand-gold" />
                Studio Alert Feed ({filtered.length})
              </CardTitle>
              <CardDescription>
                Real-time inventory, order, and system events
              </CardDescription>
            </div>
            <Tabs
              value={filter}
              onValueChange={(v) => setFilter(v as AlertFilter)}
            >
              <TabsList>
                <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
                <TabsTrigger value="unread">Unread ({stats.unread})</TabsTrigger>
                <TabsTrigger value="read">Read ({stats.read})</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent className="space-y-3 pt-5">
            {filtered.length === 0 ? (
              <EmptyState
                title="No alerts in this view"
                description="Stock warnings and order milestones will appear here automatically."
              />
            ) : (
              filtered.map((n) => (
                <div
                  key={n._id}
                  className={`flex items-start gap-3 rounded-xl border p-4 transition ${
                    !n.read
                      ? "border-brand-gold/60 bg-brand-ivory/25"
                      : "bg-card hover:bg-muted/20"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                      n.read ? "bg-muted-foreground/30" : "bg-brand-gold"
                    }`}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold">{n.title}</h4>
                      <StatusBadge status={n.type} />
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {n.description}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDateTime(n.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

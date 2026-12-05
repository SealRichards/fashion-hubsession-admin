"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React, { useState } from "react";
import { CheckCheck, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, StatusBadge } from "@/components/shared";
import {
  useBroadcastNotification,
  useMarkAllNotificationsRead,
  useNotifications,
} from "@/hooks";
import { formatDateTime } from "@/utils/formatters";

export default function NotificationsPage() {
  const { data: notifications = [], isLoading } = useNotifications();
  const markAllRead = useMarkAllNotificationsRead();
  const broadcast = useBroadcastNotification();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    await broadcast.mutateAsync({ title, description, type: "system", onClick: "/shop" });
    setTitle("");
    setDescription("");
  };

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="View real-time store alerts and broadcast announcements to customers."
        breadcrumbs={[{ label: "Engagement", href: "/dashboard" }, { label: "Notifications" }]}
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          >
            <CheckCheck className="mr-1.5 h-4 w-4" />
            Mark All Read
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Broadcast to All Customers</CardTitle>
          </CardHeader>
          <CardContent>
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
                  placeholder="Explore our newly handcrafted velvet & Aso-oke bags."
                />
              </div>
              <Button type="submit" className="w-full" disabled={broadcast.isPending}>
                <Send className="mr-1.5 h-4 w-4" />
                {broadcast.isPending ? "Broadcasting..." : "Send Broadcast"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Recent Admin Alerts ({notifications.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`rounded-lg border p-3.5 ${!n.read ? "border-brand-gold/60 bg-brand-ivory/25" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-semibold text-sm">{n.title}</h4>
                  <StatusBadge status={n.type} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{n.description}</p>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {formatDateTime(n.createdAt)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


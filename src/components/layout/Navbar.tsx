"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Menu, PanelLeft, Search, Settings, Trash2 } from "lucide-react";
import { useSidebar } from "@/context/sidebar-context";
import {
  useDeleteAllNotifications,
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useNotifications,
} from "@/hooks";
import { getGreeting } from "@/utils/getGreeting";
import { formatDate } from "@/utils/formatters";
import type { AdminUser } from "@/types";

export function Navbar({ user }: { user: AdminUser }) {
  const { isCollapsed, isMobile, setMobileOpen, toggleCollapse } = useSidebar();
  const { data: notifications = [] } = useNotifications();
  const markAllRead = useMarkAllNotificationsRead();
  const deleteNotification = useDeleteNotification();
  const deleteAllNotifications = useDeleteAllNotifications();
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur lg:px-6">
      <div className="flex items-center gap-3">
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-md p-2 text-muted-foreground hover:bg-muted"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        ) : isCollapsed ? (
          <button
            type="button"
            onClick={toggleCollapse}
            className="rounded-md border p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Expand sidebar"
          >
            <PanelLeft className="h-4 w-4" />
          </button>
        ) : null}
        <div>
          <p className="text-sm font-medium text-foreground">
            {getGreeting()}, <span className="font-semibold">{user.firstName}</span>
          </p>
          <p className="hidden text-[11px] text-muted-foreground sm:block">
            Fashion Hubsession Storefront &amp; Fulfilment Console
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link
          href="/products"
          className="hidden items-center gap-2 rounded-lg border bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted sm:flex"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search catalog...</span>
          <kbd className="rounded border bg-background px-1.5 py-0.5 text-[10px]">⌘K</kbd>
        </Link>

        {/* Interactive Notification Bell Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((p) => !p)}
            className="relative rounded-lg border p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold text-brand-black">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xl z-50">
              <div className="flex items-center justify-between border-b px-4 py-3">
                <div>
                  <p className="text-sm font-semibold">Notifications</p>
                  <p className="text-[11px] text-muted-foreground">
                    {unreadCount} unread alert{unreadCount === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllRead.mutate()}
                      disabled={markAllRead.isPending}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-brand-gold hover:bg-muted"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark read
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={() => deleteAllNotifications.mutate()}
                      disabled={deleteAllNotifications.isPending}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear all
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-72 divide-y overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-muted-foreground">
                    No notifications yet.
                  </p>
                ) : (
                  notifications.slice(0, 6).map((item) => {
                    const normalizedHref = (item.onClick || "/notifications")
                      .replace(/^\/admin(?=\/|$)/, "")
                      .replace(/^\/newsletter-management$/, "/newsletter");
                    const targetHref = normalizedHref || "/notifications";
                    return (
                      <div
                        key={item._id}
                        className={`flex items-start gap-2 px-4 py-3 text-xs transition hover:bg-muted/50 ${
                          !item.read ? "bg-brand-gold/5" : ""
                        }`}
                      >
                        <Link
                          href={targetHref}
                          onClick={() => setNotifOpen(false)}
                          className="min-w-0 flex-1"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-medium text-foreground">{item.title}</p>
                            {!item.read && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-gold" />
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-muted-foreground">
                            {item.description}
                          </p>
                          <p className="mt-1 text-[10px] text-muted-foreground">
                            {formatDate(item.createdAt)}
                          </p>
                        </Link>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            deleteNotification.mutate(item._id);
                          }}
                          disabled={deleteNotification.isPending}
                          aria-label={`Delete ${item.title}`}
                          title="Delete notification"
                          className="mt-0.5 shrink-0 rounded p-1 text-muted-foreground transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="border-t bg-muted/20 px-4 py-2.5 text-center">
                <Link
                  href="/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-medium text-foreground hover:underline"
                >
                  View all notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        <Link
          href="/settings"
          className="rounded-lg border p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Settings"
        >
          <Settings className="h-4 w-4" />
        </Link>
      </div>
    </header>
  );
}

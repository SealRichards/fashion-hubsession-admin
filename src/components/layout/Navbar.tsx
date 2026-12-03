"use client";

import React from "react";
import Link from "next/link";
import { Bell, Menu, Search, Settings } from "lucide-react";
import { useSidebar } from "@/context/sidebar-context";
import { useNotifications } from "@/hooks";
import { getGreeting } from "@/utils/getGreeting";
import type { AdminUser } from "@/types";

export function Navbar({ user }: { user: AdminUser }) {
  const { isMobile, setMobileOpen } = useSidebar();
  const { data: notifications } = useNotifications();
  const unreadCount = (notifications ?? []).filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur lg:px-6">
      <div className="flex items-center gap-3">
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-md p-2 text-muted-foreground hover:bg-muted"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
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

        <Link
          href="/notifications"
          className="relative rounded-lg border p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold text-brand-black">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>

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


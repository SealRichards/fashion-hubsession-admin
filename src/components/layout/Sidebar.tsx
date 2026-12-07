"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  ChevronDown,
  CreditCard,
  FileText,
  FolderTree,
  Gift,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  PanelLeft,
  Percent,
  PlusCircle,
  Settings,
  ShoppingCart,
  Star,
  Truck,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/context/sidebar-context";
import { FHLogo } from "@/components/brand/FHLogo";
import { useLogoutAdmin } from "@/hooks";
import type { AdminUser } from "@/types";

type NavItem = {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Atelier & Catalog",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Collections", href: "/products", icon: Package },
      { label: "New Piece", href: "/products/add", icon: PlusCircle },
      { label: "Client Orders", href: "/orders", icon: ShoppingCart },
      { label: "Clients", href: "/customers", icon: Users },
      { label: "Dispatch", href: "/shipments", icon: Truck },
      { label: "Delivery Zones", href: "/shipping/add", icon: PlusCircle },
    ],
  },
  {
    title: "Treasury & Storefront",
    items: [
      { label: "Transactions", href: "/transactions", icon: CreditCard },
      { label: "Gift Cards", href: "/gift-cards", icon: Gift },
      { label: "Categories", href: "/categories", icon: FolderTree },
      { label: "Promotions", href: "/discounts", icon: Percent },
      { label: "Client Reviews", href: "/reviews", icon: Star },
    ],
  },
  {
    title: "Editorial & Concierge",
    items: [
      { label: "Concierge Inbox", href: "/inquiries", icon: MessageSquare },
      { label: "Journal / Blogs", href: "/blogs", icon: FileText },
      { label: "VIP Newsletter", href: "/newsletter", icon: Mail },
      { label: "Studio Alerts", href: "/notifications", icon: Bell },
      { label: "Audit Trail", href: "/activity-logs", icon: Activity },
      { label: "Studio Settings", href: "/settings", icon: Settings },
    ],
  },
];

export function Sidebar({ user }: { user: AdminUser }) {
  const pathname = usePathname();
  const { isCollapsed, isMobile, mobileOpen, setMobileOpen, toggleCollapse } =
    useSidebar();
  const logout = useLogoutAdmin();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "Atelier & Catalog": true,
    "Treasury & Storefront": true,
    "Editorial & Concierge": true,
  });

  const toggleGroup = (title: string) => {
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r bg-card text-card-foreground">
      <div
        className={cn(
          "flex h-16 items-center border-b px-3",
          isCollapsed && !isMobile ? "justify-center" : "justify-between",
        )}
      >
        <Link href="/dashboard" className="min-w-0 overflow-hidden">
          <FHLogo collapsed={isCollapsed && !isMobile} />
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="shrink-0 rounded-md p-1.5 text-muted-foreground hover:bg-muted"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        ) : !isCollapsed ? (
          <button
            type="button"
            onClick={toggleCollapse}
            className="shrink-0 rounded-md p-1.5 text-muted-foreground hover:bg-muted"
            aria-label="Collapse sidebar"
          >
            <PanelLeft className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => {
          const isOpen = openGroups[group.title] ?? true;
          return (
            <div key={group.title} className="mb-4">
              {(!isCollapsed || isMobile) && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.title)}
                  className="mb-1.5 flex w-full items-center justify-between px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
                >
                  <span>{group.title}</span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform",
                      !isOpen && "-rotate-90",
                    )}
                  />
                </button>
              )}
              {(isOpen || (isCollapsed && !isMobile)) && (
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active =
                      pathname === item.href ||
                      (item.href !== "/dashboard" &&
                        item.href !== "/products" &&
                        pathname.startsWith(`${item.href}/`));
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => isMobile && setMobileOpen(false)}
                          className={cn(
                            "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                            active
                              ? "bg-brand-black text-brand-ivory font-medium shadow-sm"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground",
                            isCollapsed && !isMobile && "justify-center px-2",
                          )}
                          title={isCollapsed ? item.label : undefined}
                        >
                          {Icon && (
                            <Icon
                              className={cn(
                                "h-4 w-4 shrink-0",
                                active ? "text-brand-gold" : "text-muted-foreground",
                              )}
                            />
                          )}
                          {(!isCollapsed || isMobile) && <span>{item.label}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t p-3">
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-lg bg-muted/50 p-2",
            isCollapsed && !isMobile && "justify-center",
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-black text-xs font-semibold text-brand-gold">
            {user.avatar?.url ? (
              <img
                src={user.avatar.url}
                alt={`${user.firstName} ${user.lastName}`}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <>
                {user.firstName?.[0]}
                {user.lastName?.[0]}
              </>
            )}
          </div>
          {(!isCollapsed || isMobile) && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-foreground">
                  {user.firstName} {user.lastName}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-background hover:text-destructive"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
        )}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-[260px] transition-transform duration-300",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          {sidebarContent}
        </aside>
      </>
    );
  }

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 transition-all duration-300",
        isCollapsed ? "w-[72px]" : "w-[260px]",
      )}
    >
      {sidebarContent}
    </aside>
  );
}


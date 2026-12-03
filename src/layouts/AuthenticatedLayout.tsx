"use client";

import React, { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { SidebarProvider, useSidebar } from "@/context/sidebar-context";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Loader } from "@/components/shared";
import { useGetLoggedInAdmin } from "@/hooks";
import { cn } from "@/lib/utils";

function LayoutContent({ children }: { children: ReactNode }) {
  const { isCollapsed, isMobile } = useSidebar();
  const { data: admin, isLoading, isError } = useGetLoggedInAdmin();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!admin || isError || admin.role !== "admin")) {
      router.replace("/login");
    }
  }, [admin, isLoading, isError, router]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
        <Loader />
      </div>
    );
  }

  if (!admin || admin.role !== "admin") return null;

  return (
    <div className="min-h-screen bg-muted/20">
      <Sidebar user={admin} />
      <div
        className={cn(
          "flex min-h-screen flex-col transition-all duration-300 ease-in-out",
          !isMobile && (isCollapsed ? "pl-[72px]" : "pl-[260px]"),
          isMobile && "pl-0",
        )}
      >
        <Navbar user={admin} />
        <main className="flex-1 overflow-x-hidden p-4 lg:p-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <LayoutContent>{children}</LayoutContent>
    </SidebarProvider>
  );
}


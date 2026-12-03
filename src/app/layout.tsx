import type { Metadata, Viewport } from "next";
import "../styles/globals.css";
import { cn } from "@/lib/utils";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import { Toaster } from "@/components/ui/sonner";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Fashion Hubsession Admin — Luxury Fashion E-Commerce Console",
    template: "%s | Fashion Hubsession Admin",
  },
  description:
    "Official Admin Console for Fashion Hubsession — Handcrafted Aso-oke, Leather & Velvet Bags, Shoes, Belts, Wallets, Purses & Accessories.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0B0B",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="font-sans antialiased">
      <body className={cn("min-h-screen bg-background text-foreground font-sans antialiased")}>
        <ReactQueryProvider>
          {children}
          <Toaster richColors position="bottom-right" />
        </ReactQueryProvider>
      </body>
    </html>
  );
}


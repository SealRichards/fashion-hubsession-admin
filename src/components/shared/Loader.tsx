"use client";

import React from "react";
import Image from "next/image";

export function FHLoader({
  label = "Loading Fashion Hubsession...",
}: {
  label?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        minHeight: "55vh",
        width: "100%",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
      className="relative overflow-hidden px-4"
    >
      {/* Subtle Ambient Gold Glow */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
        <div className="h-[280px] w-[280px] rounded-full bg-brand-gold/15 blur-3xl" />
      </div>

      {/* Main Content Wrapper */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-6 text-center">
        {/* Logo Container with Rippling Ring */}
        <div className="relative flex items-center justify-center">
          <div className="absolute h-28 w-28 animate-ping rounded-full bg-brand-gold/20 opacity-75 duration-1000" />
          <div
            style={{ width: 88, height: 88 }}
            className="relative flex items-center justify-center overflow-hidden rounded-3xl border border-brand-gold/40 bg-brand-black p-2 shadow-2xl transition-transform duration-700 hover:scale-105"
          >
            <Image
              src="/assets/main-logo-transparent.jpeg"
              alt="Fashion Hubsession Logo"
              width={72}
              height={72}
              className="h-full w-full rounded-2xl object-contain"
              priority
            />
          </div>
        </div>

        {/* Brand Title & Bouncing Dots */}
        <div className="flex flex-col items-center gap-2.5 text-center">
          <h3 className="font-serif text-lg font-bold tracking-[0.26em] text-foreground md:text-xl">
            FASHION HUBSESSION
          </h3>
          <div className="flex items-center justify-center gap-2.5">
            <div className="flex space-x-1">
              <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-gold [animation-delay:-0.3s]" />
              <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-gold [animation-delay:-0.15s]" />
              <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-gold" />
            </div>
            <p className="text-xs font-medium text-muted-foreground sm:text-sm">
              {label}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Loader({
  label = "Loading Fashion Hubsession Admin...",
}: {
  label?: string;
}) {
  return <FHLoader label={label} />;
}

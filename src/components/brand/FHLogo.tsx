import React from "react";
import { cn } from "@/lib/utils";

type FHLogoProps = {
  collapsed?: boolean;
  variant?: "dark" | "light";
  className?: string;
};

export function FHLogo({
  collapsed = false,
  variant = "light",
  className,
}: FHLogoProps) {
  const isDarkBg = variant === "dark";

  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white",
          isDarkBg ? "border-brand-gold/50" : "border-brand-gold/40",
        )}
      >
        <img
          src="/assets/main-logo-transparent.jpeg"
          alt="Fashion Hubsession Logo"
          className="h-full w-full object-contain"
        />
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none whitespace-nowrap">
          <span
            className={cn(
              "font-serif text-[13px] font-bold tracking-[0.1em] uppercase",
              isDarkBg ? "text-brand-ivory" : "text-brand-black dark:text-brand-ivory",
            )}
          >
            Fashion <span className="text-brand-gold">Hubsession</span>
          </span>
          <span className="mt-1 text-[8px] font-medium tracking-[0.18em] text-brand-taupe uppercase">
            Style · Elegance · Confidence
          </span>
        </div>
      )}
    </div>
  );
}


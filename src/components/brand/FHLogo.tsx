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
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
          isDarkBg
            ? "border-brand-gold/50 bg-brand-black"
            : "border-brand-gold/40 bg-brand-black",
        )}
      >
        <svg
          viewBox="0 0 40 40"
          className="h-6 w-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Fashion Hubsession Monogram"
        >
          <path
            d="M7 9H19V14H12V18H18V23H12V31H7V9Z"
            fill="#C6A15B"
          />
          <path
            d="M21 9H26V18H30V9H35V31H30V23H26V31H21V9Z"
            fill="#F5F0E6"
          />
        </svg>
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-serif text-sm font-bold tracking-[0.14em] uppercase",
              isDarkBg ? "text-brand-ivory" : "text-brand-black dark:text-brand-ivory",
            )}
          >
            Fashion <span className="text-brand-gold">Hubsession</span>
          </span>
          <span className="mt-1 text-[9px] font-medium tracking-[0.22em] text-brand-taupe uppercase">
            Style · Elegance · Confidence
          </span>
        </div>
      )}
    </div>
  );
}


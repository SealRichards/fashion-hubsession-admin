"use client";

import React, { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

type InfoPopoverProps = {
  content: string;
  title?: string;
  className?: string;
  align?: "left" | "right";
};

export function InfoPopover({
  content,
  title,
  className,
  align = "right",
}: InfoPopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className={cn("relative inline-flex items-center", className)}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label={title ? `Info: ${title}` : "More information"}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:border-brand-gold hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      >
        <Info className="h-2.5 w-2.5" />
      </button>

      {open ? (
        <div
          role="dialog"
          className={cn(
            "absolute top-full z-50 mt-2 w-60 rounded-xl border bg-popover p-3 text-left text-xs leading-relaxed text-popover-foreground shadow-lg",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {title ? (
            <p className="mb-1 font-semibold text-foreground">{title}</p>
          ) : null}
          <p className="text-muted-foreground">{content}</p>
        </div>
      ) : null}
    </div>
  );
}


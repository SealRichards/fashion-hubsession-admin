"use client";

import React, { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

type CustomTimePickerProps = {
  id?: string;
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

const TIME_SLOTS = Array.from({ length: 24 }, (_, h) => [
  `${String(h).padStart(2, "0")}:00`,
  `${String(h).padStart(2, "0")}:30`,
]).flat();

export function CustomTimePicker({
  id,
  value = "",
  onValueChange,
  placeholder = "Select time",
  className,
}: CustomTimePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground shadow-sm transition hover:border-brand-gold/60 focus:outline-none focus:ring-2 focus:ring-ring",
          className,
        )}
      >
        <span className={cn(!value && "text-muted-foreground")}>
          {value || placeholder}
        </span>
        <Clock className="h-4 w-4 text-muted-foreground" />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 max-h-56 overflow-y-auto rounded-xl border bg-card p-1 text-card-foreground shadow-xl">
          {TIME_SLOTS.map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => {
                onValueChange(slot);
                setOpen(false);
              }}
              className={cn(
                "block w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition",
                value === slot
                  ? "bg-brand-black text-brand-ivory"
                  : "hover:bg-muted",
              )}
            >
              {slot}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

import React from "react";

export function Loader({ label = "Loading Fashion Hubsession Admin..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-gold border-t-brand-black" />
      <p className="text-xs font-medium tracking-wide text-muted-foreground">{label}</p>
    </div>
  );
}


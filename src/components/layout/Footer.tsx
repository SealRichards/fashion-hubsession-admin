import React from "react";

export function Footer() {
  return (
    <footer className="border-t bg-background px-4 py-3 text-xs text-muted-foreground lg:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
        <p>
          &copy; {new Date().getFullYear()} <strong className="text-foreground">Fashion Hubsession</strong> — Style. Elegance. Confidence.
        </p>
        <p className="text-[11px]">
          WhatsApp Concierge: 08021175935 &bull; @fashionhubsessionbyomodunni
        </p>
      </div>
    </footer>
  );
}


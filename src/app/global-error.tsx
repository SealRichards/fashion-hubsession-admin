"use client";

import React from "react";
import { ErrorView } from "@/components/shared";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <ErrorView
          code="500"
          title="Critical Application Error"
          description="We encountered a critical error. Click Try Again to reload the console."
          onRetry={reset}
        />
      </body>
    </html>
  );
}


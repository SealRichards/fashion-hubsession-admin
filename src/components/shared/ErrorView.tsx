import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FHLogo } from "@/components/brand/FHLogo";

type ErrorViewProps = {
  code: string;
  title: string;
  description: string;
  onRetry?: () => void;
};

export function ErrorView({ code, title, description, onRetry }: ErrorViewProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-ivory/40 px-4 text-center">
      <FHLogo className="mb-8" />
      <p className="font-serif text-6xl font-bold text-brand-gold">{code}</p>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
      <div className="mt-6 flex items-center gap-3">
        {onRetry && (
          <Button type="button" variant="outline" onClick={onRetry}>
            Try Again
          </Button>
        )}
        <Button asChild>
          <Link href="/dashboard">Return to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}


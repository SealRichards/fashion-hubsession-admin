import React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { InfoPopover } from "./InfoPopover";
import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: string | number;
  delta?: string;
  trend?: "up" | "down" | "neutral";
  subtext?: string;
  info?: string;
  className?: string;
};

export function StatCard({
  label,
  value,
  delta,
  trend = "up",
  subtext = "vs Last Month",
  info,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("border-border/80", className)}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <InfoPopover
            title={label}
            content={
              info ||
              `Live metric for ${label.toLowerCase()} across your Fashion Hubsession store.`
            }
          />
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
          {value}
        </p>
        {delta && (
          <div className="mt-2 flex items-center gap-1 text-xs">
            {trend === "up" && (
              <span className="inline-flex items-center gap-0.5 font-medium text-emerald-600">
                <ArrowUpRight className="h-3.5 w-3.5" />
                {delta}
              </span>
            )}
            {trend === "down" && (
              <span className="inline-flex items-center gap-0.5 font-medium text-rose-600">
                <ArrowDownRight className="h-3.5 w-3.5" />
                {delta}
              </span>
            )}
            {trend === "neutral" && (
              <span className="font-medium text-muted-foreground">{delta}</span>
            )}
            <span className="text-muted-foreground">{subtext}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


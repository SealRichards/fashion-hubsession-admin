import React from "react";
import { LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ViewMode } from "@/types";

type ViewModeToggleProps = {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
};

export function ViewModeToggle({ mode, onChange }: ViewModeToggleProps) {
  return (
    <div className="inline-flex items-center rounded-lg border bg-background p-0.5">
      <Button
        type="button"
        size="sm"
        variant={mode === "list" ? "default" : "ghost"}
        className="h-7 gap-1.5 px-2.5 text-xs"
        onClick={() => onChange("list")}
        aria-label="List view"
      >
        <List className="h-3.5 w-3.5" />
        List
      </Button>
      <Button
        type="button"
        size="sm"
        variant={mode === "grid" ? "default" : "ghost"}
        className="h-7 gap-1.5 px-2.5 text-xs"
        onClick={() => onChange("grid")}
        aria-label="Grid view"
      >
        <LayoutGrid className="h-3.5 w-3.5" />
        Grid
      </Button>
    </div>
  );
}


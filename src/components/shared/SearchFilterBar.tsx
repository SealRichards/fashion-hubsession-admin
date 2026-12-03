import React, { type ReactNode } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

type SearchFilterBarProps = {
  search: string;
  onSearchChange: (val: string) => void;
  placeholder?: string;
  children?: ReactNode;
};

export function SearchFilterBar({
  search,
  onSearchChange,
  placeholder = "Search...",
  children,
}: SearchFilterBarProps) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={placeholder}
            className="pl-8"
          />
        </div>
        {children}
      </div>
    </div>
  );
}


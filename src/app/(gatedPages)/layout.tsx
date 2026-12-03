import React, { type ReactNode } from "react";
import AuthenticatedLayout from "@/layouts/AuthenticatedLayout";

export default function GatedPagesLayout({ children }: { children: ReactNode }) {
  return <AuthenticatedLayout>{children}</AuthenticatedLayout>;
}


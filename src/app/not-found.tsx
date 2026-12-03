import React from "react";
import { ErrorView } from "@/components/shared";

export default function NotFoundPage() {
  return (
    <ErrorView
      code="404"
      title="Page Not Found"
      description="The admin page you requested could not be found or has been moved."
    />
  );
}


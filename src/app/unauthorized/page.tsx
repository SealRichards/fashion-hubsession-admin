import React from "react";
import { ErrorView } from "@/components/shared";

export default function UnauthorizedPage() {
  return (
    <ErrorView
      code="403"
      title="Access Denied"
      description="You do not have administrator permissions to access this section."
    />
  );
}


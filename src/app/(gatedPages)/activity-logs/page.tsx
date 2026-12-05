"use client";

import { TablePageSkeleton } from "@/components/Skeletons";
import React from "react";
import { Card } from "@/components/ui/card";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared";
import { useActivityLogs } from "@/hooks";
import { formatDateTime } from "@/utils/formatters";

export default function ActivityLogsPage() {
  const { data: logs = [], isLoading } = useActivityLogs();

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Logs"
        description="Audit trail of admin sign-ins, orders, Paystack payments, and store updates."
        breadcrumbs={[{ label: "Engagement", href: "/dashboard" }, { label: "Activity Logs" }]}
      />

      {logs.length === 0 ? (
        <EmptyState
          title="No activity logs yet"
          description="System and admin audit logs will appear here."
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Actor</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.map((log) => {
                  const actor =
                    typeof log.user === "object" && log.user !== null
                      ? `${log.user.firstName} ${log.user.lastName} (${log.user.email})`
                      : "System";
                  return (
                    <tr key={log._id} className="hover:bg-muted/20">
                      <td className="px-4 py-3">
                        <StatusBadge status={log.action} />
                      </td>
                      <td className="px-4 py-3 text-xs">{actor}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {log.details}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatDateTime(log.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}


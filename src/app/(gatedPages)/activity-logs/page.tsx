"use client";

import React, { useMemo, useState } from "react";
import { Activity, Clock } from "lucide-react";
import { TablePageSkeleton } from "@/components/Skeletons";
import { Card } from "@/components/ui/card";
import {
  EmptyState,
  PageHeader,
  SearchFilterBar,
  StatCard,
  StatusBadge,
} from "@/components/shared";
import { useActivityLogs } from "@/hooks";
import { formatDateTime } from "@/utils/formatters";

export default function ActivityLogsPage() {
  const { data: logs = [], isLoading } = useActivityLogs();
  const [search, setSearch] = useState("");

  const stats = useMemo(() => {
    const distinctActions = new Set(logs.map((l) => l.action)).size;
    const latest = logs[0]?.createdAt ? formatDateTime(logs[0].createdAt) : "—";
    return {
      total: logs.length,
      distinctActions,
      latest,
    };
  }, [logs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter((log) => {
      const actor =
        typeof log.user === "object" && log.user !== null
          ? `${log.user.firstName} ${log.user.lastName} ${log.user.email}`
          : "System";
      return (
        log.action.toLowerCase().includes(q) ||
        (log.details || "").toLowerCase().includes(q) ||
        actor.toLowerCase().includes(q)
      );
    });
  }, [logs, search]);

  if (isLoading) return <TablePageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Trail & Activity Logs"
        description="Chronological audit trail of admin sign-ins, orders, Paystack settlements, and store updates."
        breadcrumbs={[
          { label: "Editorial & Concierge", href: "/dashboard" },
          { label: "Audit Trail" },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Audit Events" value={stats.total} />
        <StatCard label="Distinct Event Types" value={stats.distinctActions} />
        <StatCard label="Latest Activity" value={stats.latest} />
      </div>

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search by action, actor email, or event details..."
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No activity logs found"
          description="System and admin audit logs will appear here."
        />
      ) : (
        <Card className="overflow-hidden">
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
                {filtered.map((log) => {
                  const actor =
                    typeof log.user === "object" && log.user !== null
                      ? `${log.user.firstName} ${log.user.lastName}`
                      : "System";
                  const actorEmail =
                    typeof log.user === "object" && log.user !== null
                      ? log.user.email
                      : "Automated";
                  return (
                    <tr key={log._id} className="transition hover:bg-muted/20">
                      <td className="px-4 py-3.5">
                        <div className="inline-flex items-center gap-2">
                          <Activity className="h-3.5 w-3.5 text-brand-gold" />
                          <StatusBadge status={log.action} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <p className="font-semibold text-foreground">{actor}</p>
                        <p className="text-muted-foreground">{actorEmail}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {log.details}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3 w-3 opacity-70" />
                          {formatDateTime(log.createdAt)}
                        </span>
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

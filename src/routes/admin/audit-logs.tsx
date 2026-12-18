import { Loading } from "@/components/fanecto/loading";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { listAuditLogs } from "@/api/services/admin";
import { isApiError } from "@/api/errors";
import { EmptyState, ErrorState } from "@/components/fanecto/empty-state";
import { PageHeader } from "@/components/fanecto/page-header";
import { RoleGate } from "@/components/layout/role-gate";
import { formatDateTime } from "@/lib/fanecto/format";
import { useFanecto } from "@/lib/fanecto/store";
import type { AuditLog } from "@/lib/fanecto/types";

export const Route = createFileRoute("/admin/audit-logs")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <View />
    </RoleGate>
  ),
});

function View() {
  const users = useFanecto((s) => s.users);
  const [logs, setLogs] = useState<AuditLog[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    listAuditLogs(100)
      .then((rows) => {
        if (!cancelled) setLogs(rows);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLogs(null);
        setError(isApiError(err) ? err.message : "Could not load audit logs.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        invert
        kicker="Trace"
        title="Audit logs"
        description="Verification, suspension and settlement actions recorded by the server."
      />
      {loading ? (
        <Loading kind="rows"/>
      ) : error ? (
        <ErrorState body={error} />
      ) : !logs?.length ? (
        <EmptyState title="No audit events yet." body="Server-recorded admin actions will appear here." />
      ) : (
        <ul className="space-y-2">
          {logs.map((l) => (
            <li key={l.id} className="surface-ops p-4 text-sm">
              <p>
                {l.createdAt ? formatDateTime(l.createdAt) : "Unknown time"} ·{" "}
                {users.find((u) => u.id === l.actorId)?.displayName ?? (l.actorId || "Unknown")}
              </p>
              <p className="text-ops-foreground/70">
                {l.action} → {l.target}
              </p>
              {l.reason ? <p className="mt-1 text-xs text-ops-foreground/50">{l.reason}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import { useEffect } from "react";
import { Activity, RefreshCw, ShieldAlert, ShieldCheck } from "lucide-react";
import { getSecuritySummary, SECURITY_EVENTS, type SecurityEvent } from "@/api/services/security-monitor";
import { AdminCard, AdminError } from "@/components/fanecto/admin/chrome";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";
import { formatAdminDateTime } from "@/lib/fanecto/admin-display";

const LABELS: Record<SecurityEvent, string> = {
  login_success: "Successful password sign-ins",
  login_failed: "Rejected password sign-ins",
  login_throttled: "Throttled password sign-ins",
  auth_throttled: "Other authentication requests limited",
  api_unauthorized: "Unauthorised API requests",
  api_forbidden: "Forbidden API requests",
  api_throttled: "Other API requests limited",
  api_server_error: "API server errors",
};

export function AdminSecurityMonitor() {
  const query = useAdminQuery(getSecuritySummary, []);
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") query.refresh();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [query.refresh]);
  const data = query.data;
  const flagged = data?.alert === "elevated";
  const max = Math.max(1, ...(data?.hourly.map((h) => h.login_failed + h.login_throttled) ?? []));

  return (
    <AdminCard className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Activity className="size-5" /> Security monitoring</h2>
          <p className="mt-1 text-sm text-ops-muted">Authentication activity and API protection · current and previous 23 hours.</p>
        </div>
        <Button variant="outline" size="sm" onClick={query.refresh} disabled={query.loading}><RefreshCw className="size-4" /> Refresh</Button>
      </div>
      {query.error ? <AdminError message={query.error} onRetry={query.refresh} /> :
        !data ? <p role="status" className="text-sm text-ops-muted">Loading security activity…</p> :
        <>
          {data.monitor_status === "degraded" && <p role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">Monitoring is delayed. Check database availability and server logs.</p>}
          <div className={`flex items-start gap-3 rounded-xl border p-3 ${flagged ? "border-amber-500/40 bg-amber-500/10" : "border-ops-foreground/15"}`}>
            {flagged ? <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-600" /> : <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" />}
            <div>
              <p className="font-medium">{flagged ? "Elevated sign-in activity" : "No sign-in spike detected"}</p>
              <p className="text-xs text-ops-muted">{flagged ? "Review failed and throttled attempts and hosting logs." : "No threshold breach in the displayed period. This does not prove the platform is secure."}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(["login_success", "login_failed", "login_throttled", "api_forbidden"] as const).map((key) => (
              <div key={key} className="rounded-xl border border-ops-foreground/15 p-3">
                <p className="text-xs text-ops-muted">{LABELS[key]}</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums">{data.totals[key].toLocaleString()}</p>
              </div>
            ))}
          </div>
          <div>
            <h3 className="text-sm font-semibold">Rejected and throttled sign-ins by hour</h3>
            <div className="mt-3 flex h-20 items-end gap-1" role="img" aria-label="Hourly rejected and throttled sign-ins. Exact counts are reported in the table below.">
              {data.hourly.map((hour) => {
                const count = hour.login_failed + hour.login_throttled;
                return <div key={hour.hour} className="min-w-0 flex-1 rounded-t bg-primary/70" title={`${formatAdminDateTime(new Date(hour.hour * 1000).toISOString())}: ${count}`} style={{height: `${count ? Math.max(2, count / max * 100) : 0}%`}} />;
              })}
            </div>
          </div>
          <div className="divide-y divide-ops-foreground/10">
            {SECURITY_EVENTS.map((event) => (
              <div key={event} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0"><p className="text-sm">{LABELS[event]}</p>
                  <p className="text-xs text-ops-muted">{data.last_seen[event] ? "Last seen " + formatAdminDateTime(new Date(data.last_seen[event]! * 1000).toISOString()) : "No events recorded in the last seven days"}</p></div>
                <Badge variant="outline">{data.totals[event].toLocaleString()}</Badge>
              </div>
            ))}
          </div>
          <p className="text-xs text-ops-muted">Updates every 30 seconds while open. Counters are aggregated; no credentials, email addresses or IP addresses are displayed.</p>
        </>}
    </AdminCard>
  );
}

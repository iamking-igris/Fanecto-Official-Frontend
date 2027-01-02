import { AdminDataSkeleton } from "@/components/fanecto/page-loading";
import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Cloud, Database, Download, Clock, HardDrive, LockKeyhole, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { backupStartErrorMessage, createBackup, getBackupDownload, getBackupStatus, type BackupRun } from "@/api/services/backups";
import { AdminCard, AdminPageHeader } from "@/components/fanecto/admin/chrome";
import { Button } from "@/components/ui/button";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";

const date = (value?: string | null) => value ? new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos",
}).format(new Date(value)) : "—";
const bytes = (value = 0) => value >= 1024 ** 3 ? `${(value / 1024 ** 3).toFixed(2)} GB` :
  value >= 1024 ** 2 ? `${(value / 1024 ** 2).toFixed(2)} MB` : `${(value / 1024).toFixed(1)} KB`;

function RunStatus({ status }: { status: BackupRun["status"] }) {
  const verified = status === "verified";
  const running = status === "running";
  const Icon = verified ? CheckCircle2 : running ? Loader2 : AlertTriangle;
  return <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${verified ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300" : running ? "bg-blue-500/10 text-blue-600 dark:text-blue-300" : "bg-amber-500/15 text-amber-700 dark:text-amber-300"}`}>
    <Icon className={`size-3.5 ${running ? "animate-spin" : ""}`} />{verified ? "Verified" : running ? "In progress" : status === "interrupted" ? "Interrupted" : "Failed"}
  </span>;
}

export function AdminBackups() {
  const query = useAdminQuery(getBackupStatus, []);
  const { data, refresh, loading, error } = query;
  const [creating, setCreating] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const running = data?.history.some((row) => row.status === "running") ?? false;
  const blocked = !data?.enabled || !data.ready || !data.can_manage || Boolean(error);
  useEffect(() => {
    const timer = window.setInterval(refresh, running ? 5000 : 30000);
    return () => window.clearInterval(timer);
  }, [refresh, running]);

  async function start() {
    setCreating(true);
    try {
      await createBackup();
      toast.success("Backup started. Verification will appear in history.");
    } catch (err) {
      toast.error(backupStartErrorMessage(err));
    } finally {
      setCreating(false);
      refresh();
    }
  }

  async function download(id: string) {
    setDownloading(id);
    try {
      const result = await getBackupDownload(id);
      const url = new URL(result.url);
      if (url.protocol !== "https:" || !url.hostname.endsWith(".r2.cloudflarestorage.com")) throw new Error("Invalid download destination.");
      // Do not cache or store the signed URL; R2 sends the encrypted file as an attachment.
      const anchor = document.createElement("a");
      anchor.href = url.href;
      anchor.referrerPolicy = "no-referrer";
      anchor.rel = "noopener noreferrer";
      anchor.click();
      toast.success("Encrypted backup download requested.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not download backup.");
    } finally {
      setDownloading(null);
    }
  }

  return <div className="mx-auto min-w-0 max-w-6xl space-y-5">
    <AdminPageHeader title="Backup & Recovery" description="Protect Fanecto’s Neon database with verified snapshots in private storage."
      onRefresh={refresh} refreshing={loading}
      actions={<Button onClick={start} disabled={blocked || creating || running}>
        {creating || running ? <Loader2 className="size-4 animate-spin" /> : <Database className="size-4" />}
        {running ? "Backup in progress" : "Create backup"}
      </Button>} />

    {error && <AdminCard className="border border-red-500/30 text-sm text-red-600 dark:text-red-300"><span role="alert">{error} — refresh to try again.</span></AdminCard>}
    {loading && !data && !error && <div role="status" aria-label="Loading backup status" aria-busy="true"><AdminDataSkeleton layout="admin-backups" path="/admin/backups" /></div>}
    {data && <>
      <AdminCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><ShieldCheck className="size-6" /></div>
          <div>
            <h2 className="font-semibold">{!data.enabled ? "Automatic backups disabled" : !data.ready ? "Configuration incomplete" : data.overdue ? "Backup needs attention" : "Backup protection active"}</h2>
            <p className="mt-1 text-sm text-ops-muted">{!data.enabled ? "Enable the backup service in your backend environment after configuration." : !data.ready ? "Complete the backend configuration before running snapshots." : data.overdue ? "No recent verified snapshot. Review progress and failures below." : "Snapshots are created and checked automatically while the backend is running."}</p>
          </div>
        </div>
        <span className="w-fit shrink-0 rounded-full border border-ops-foreground/15 px-3 py-1 text-xs font-medium">{data.enabled && data.ready ? "Every 6 hours" : "Not active"}</span>
      </AdminCard>
      {data.issues.length > 0 && <AdminCard className="space-y-2 border border-amber-500/40">
        <h2 className="flex items-center gap-2 font-semibold"><AlertTriangle className="size-4 text-amber-600" /> Configuration required</h2>
        <ul className="space-y-1 text-sm text-ops-muted">{data.issues.map((issue) => <li key={issue} className="break-words">• {issue}</li>)}</ul>
        <p className="text-xs text-ops-muted">Secrets are configured in the backend host, never here.</p>
      </AdminCard>}
      {!data.can_manage && <p className="text-sm text-ops-muted">You can view backup status. Only authorised backup administrators can create snapshots or download age-encrypted archives.</p>}
      {data.encryption_mode === "r2-managed" && <AdminCard className="space-y-1 border border-amber-500/40">
        <h2 className="font-semibold">Cloudflare-managed encryption</h2>
        <p className="text-sm text-ops-muted">R2 encrypts archives at rest. Downloaded database files are readable, so recover them only from the private R2 console using an authorised infrastructure account.</p>
      </AdminCard>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Last verified", value: date(data.last_verified_at), Icon: CheckCircle2 },
          { label: "Next target (WAT)", value: data.overdue ? "Due now" : date(data.next_due_at), Icon: Clock },
          { label: "Verified archive size", value: bytes(data.total_verified_bytes), Icon: HardDrive },
          { label: "Retention target", value: `${data.retention_days} days`, Icon: Cloud },
        ].map(({ label, value, Icon }) => <AdminCard key={label} className="min-w-0 space-y-2">
          <Icon className="size-5 text-primary" /><p className="text-xs text-ops-muted">{label}</p>
          <p className="break-words text-base font-semibold sm:text-lg">{value}</p>
        </AdminCard>)}
      </div>
      <AdminCard className="space-y-4">
        <div><h2 className="text-lg font-semibold">Backup history</h2><p className="text-sm text-ops-muted">Latest attempts within the retention window. Times are WAT. Age-encrypted archives can be downloaded here; R2-managed archives stay in the private R2 console.</p></div>
        {!data.history.length ? <div className="rounded-xl border border-dashed border-ops-foreground/15 p-8 text-center">
          <Database className="mx-auto mb-3 size-8 text-ops-muted" /><p className="font-medium">No backup history yet</p>
          <p className="mt-1 text-sm text-ops-muted">The first snapshot will appear here once the service runs.</p>
        </div> : <div className="divide-y divide-ops-foreground/10">
          {data.history.map((row) => <div key={row.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-ops-foreground/5"><LockKeyhole className="size-5 text-ops-muted" /></div>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{date(row.started_at)}</p>
                <p className="mt-1 text-xs text-ops-muted capitalize">{row.trigger} snapshot · {row.encryption_mode === "r2-managed" ? "R2-managed" : "Age encrypted"}{row.size_bytes != null ? ` · ${bytes(row.size_bytes)}` : ""}</p>
                {row.error && <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">{row.error}</p>}
                {row.sha256 && <details className="mt-1 text-xs text-ops-muted"><summary className="cursor-pointer">SHA-256 checksum</summary><code className="block break-all pt-1">{row.sha256}</code></details>}
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2"><RunStatus status={row.status} />
              {row.status === "verified" && row.encryption_mode === "r2-managed" && <span className="text-xs text-ops-muted">Private R2 console only</span>}
              {row.status === "verified" && row.encryption_mode !== "r2-managed" && data.can_manage && <Button variant="outline" size="sm" disabled={blocked || downloading !== null} onClick={() => download(row.id)}>
                {downloading === row.id ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />} Download
              </Button>}
            </div>
          </div>)}
        </div>}
      </AdminCard>
    </>}
    <AdminCard className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><LockKeyhole className="size-5 text-primary" /> Secure recovery</h2>
      <ol className="ml-5 list-decimal space-y-2 text-sm text-ops-muted">
        <li>Obtain a verified snapshot from the private R2 bucket. Age-encrypted snapshots can also be downloaded here.</li>
        <li>Verify the SHA-256 checksum on a trusted recovery machine. Decrypt only if the archive uses age.</li>
        <li>Restore to a new, isolated Neon database and validate data before any production switch.</li>
      </ol>
      <p className="rounded-lg bg-amber-500/10 p-3 text-sm">Live database overwrite is intentionally unavailable. Snapshots contain database records, not the images, videos or documents stored in R2. Retention requires the R2 lifecycle rule.</p>
    </AdminCard>
  </div>;
}

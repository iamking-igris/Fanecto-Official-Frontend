import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  getAdminSettings,
  getAdminSettingsHistory,
  patchAdminSettings,
} from "@/api/services/admin";
import { fetchPlatformConfig } from "@/api/services/platform";
import {
  AdminCard,
  AdminEmpty,
  AdminError,
  AdminPageHeader,
  AdminSkeleton,
} from "@/components/fanecto/admin/chrome";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { formatAdminDateTime } from "@/lib/fanecto/admin-display";
import {
  buildSettingsPatch,
  diffSettings,
  formatSettingDisplay,
  isRiskySettingChange,
  schemaToForm,
  validateSettingsForm,
  valuesFromForm,
  type AdminSettingsPayload,
  type SettingsHistoryEntry,
} from "@/lib/fanecto/admin-settings";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";
import * as admin from "@/api/services/admin";

export function AdminSettingsPage() {
  const query = useAdminQuery(() => getAdminSettings(), []);
  const history = useAdminQuery(() => getAdminSettingsHistory(20), []);
  const [legacy, setLegacy] = useState<Record<string, string | number | boolean>>();
  const [values, setValues] = useState<Record<string, string | number | boolean>>({});
  const [baseline, setBaseline] = useState<Record<string, string | number | boolean>>({});
  const [reasonOpen, setReasonOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!query.data) return;
    const next = valuesFromForm(schemaToForm(query.data.schema, query.data.settings));
    setValues(next);
    setBaseline(next);
  }, [query.data]);

  useEffect(() => {
    void admin.configuration().then(setLegacy).catch(() => setLegacy(undefined));
  }, []);

  const groups = useMemo(
    () => (query.data ? schemaToForm(query.data.schema, applyValues(query.data, values)) : []),
    [query.data, values],
  );
  const errors = query.data ? validateSettingsForm(query.data.schema, values) : {};
  const changes = query.data ? diffSettings(query.data.schema, baseline, values) : [];
  const dirty = changes.length > 0;
  const invalid = Object.keys(errors).length > 0;

  function applySaved(payload: AdminSettingsPayload) {
    query.setData(payload);
    const next = valuesFromForm(schemaToForm(payload.schema, payload.settings));
    setValues(next);
    setBaseline(next);
    history.refresh();
    void fetchPlatformConfig().catch(() => undefined);
  }

  async function save() {
    if (!query.data || busy || invalid) return;
    setBusy(true);
    try {
      const payload = await patchAdminSettings(
        buildSettingsPatch(query.data.schema, baseline, values, reason),
      );
      applySaved(payload);
      toast.success("Platform settings saved");
      setReason("");
      setReasonOpen(false);
      setConfirmOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save settings");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6 pb-24">
      <AdminPageHeader
        title="Platform Settings"
        description="Fees, inspections, refunds, maintenance and moderation rules. Every save is audited."
        backTo="/admin"
        backLabel="Overview"
        onRefresh={() => {
          query.refresh();
          history.refresh();
        }}
        refreshing={query.loading}
      />
      {query.loading && !query.data ? <AdminSkeleton /> : null}
      {query.error && !query.data ? (
        <AdminError message={query.error} onRetry={query.refresh} />
      ) : null}
      {query.data && !query.data.schema.length ? (
        <AdminEmpty
          title="No settings schema"
          body="The settings API did not return a schema. Retry after the backend is available."
        />
      ) : null}
      {groups.map((group) => (
        <AdminCard key={group.group} className="space-y-4">
          <h2 className="text-lg font-semibold">{group.group}</h2>
          {group.fields.map((field) => (
            <label key={field.key} className="block space-y-1.5">
              <span className="text-sm font-medium">{field.label}</span>
              {field.help ? (
                <span className="block text-xs text-ops-foreground/55">{field.help}</span>
              ) : null}
              {field.type === "boolean" ? (
                <Switch
                  checked={Boolean(values[field.key])}
                  onCheckedChange={(checked) =>
                    setValues((prev) => ({ ...prev, [field.key]: checked }))
                  }
                />
              ) : field.type === "text" && field.key.includes("message") ? (
                <Textarea
                  value={String(values[field.key] ?? "")}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="bg-transparent"
                />
              ) : (
                <div className="relative">
                  {field.type === "money" ? (
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm">
                      ₦
                    </span>
                  ) : null}
                  <Input
                    type={field.type === "text" ? "text" : "number"}
                    value={String(values[field.key] ?? "")}
                    min={field.min ?? undefined}
                    max={field.max ?? undefined}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        [field.key]:
                          field.type === "text" ? e.target.value : Number(e.target.value),
                      }))
                    }
                    className={`bg-transparent ${field.type === "money" ? "pl-7" : ""} ${
                      field.type === "percent" ? "pr-8" : ""
                    }`}
                  />
                  {field.type === "percent" ? (
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm">
                      %
                    </span>
                  ) : null}
                </div>
              )}
              {errors[field.key] ? (
                <span className="text-xs text-red-300">{errors[field.key]}</span>
              ) : null}
            </label>
          ))}
        </AdminCard>
      ))}

      <HistoryPanel entries={history.data ?? []} error={history.error} onRetry={history.refresh} />

      {legacy ? (
        <AdminCard>
          <h2 className="mb-3 text-lg font-semibold">Deployment configuration</h2>
          <p className="mb-3 text-sm text-ops-foreground/60">
            Read-only values from the current server configuration.
          </p>
          {Object.entries(legacy).map(([key, value]) => (
            <div
              key={key}
              className="flex flex-wrap justify-between gap-3 border-t border-ops-foreground/10 py-3 text-sm"
            >
              <span>{key.replace(/_/g, " ")}</span>
              <strong>{String(value)}</strong>
            </div>
          ))}
        </AdminCard>
      ) : null}

      {dirty ? (
        <div className="fixed inset-x-0 bottom-20 z-30 mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-2xl border border-ops-foreground/15 bg-ops px-4 py-3 shadow-xl lg:bottom-6">
          <p className="text-sm">Unsaved changes</p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setValues(baseline)}
            >
              Discard
            </Button>
            <Button
              disabled={invalid}
              onClick={() => {
                if (isRiskySettingChange(changes)) setConfirmOpen(true);
                else setReasonOpen(true);
              }}
            >
              Save
            </Button>
          </div>
        </div>
      ) : null}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="text-foreground">
          <DialogHeader>
            <DialogTitle>Confirm risky changes</DialogTitle>
            <DialogDescription>
              These updates affect fees, sign-ups or maintenance. Review the before and after values.
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-2 text-sm">
            {changes.map((change) => {
              const field = query.data?.schema.find((item) => item.key === change.key);
              return (
                <li key={change.key}>
                  <strong>{change.label}</strong>:{" "}
                  {formatSettingDisplay(field?.type ?? "text", change.before)} →{" "}
                  {formatSettingDisplay(field?.type ?? "text", change.after)}
                </li>
              );
            })}
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setConfirmOpen(false);
                setReasonOpen(true);
              }}
            >
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reasonOpen} onOpenChange={setReasonOpen}>
        <DialogContent className="text-foreground">
          <DialogHeader>
            <DialogTitle>Reason for this change</DialogTitle>
            <DialogDescription>A reason is required and will be stored in the audit log.</DialogDescription>
          </DialogHeader>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={4} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setReasonOpen(false)}>
              Cancel
            </Button>
            <Button disabled={busy || !reason.trim()} onClick={() => void save()}>
              {busy ? "Saving…" : "Save settings"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function applyValues(
  payload: AdminSettingsPayload,
  values: Record<string, string | number | boolean>,
): Record<string, Record<string, unknown>> {
  const next: Record<string, Record<string, unknown>> = {};
  for (const [group, fields] of Object.entries(payload.settings)) {
    next[group] = { ...fields };
  }
  for (const [key, value] of Object.entries(values)) {
    const [group, field] = key.split(".");
    if (!group || !field) continue;
    next[group] = next[group] ?? {};
    next[group][field] = value;
  }
  return next;
}

function HistoryPanel({
  entries,
  error,
  onRetry,
}: {
  entries: SettingsHistoryEntry[];
  error: string;
  onRetry: () => void;
}) {
  return (
    <AdminCard>
      <h2 className="mb-3 text-lg font-semibold">Change history</h2>
      {error ? (
        <div className="space-y-2">
          <p className="text-sm text-ops-foreground/70">{error}</p>
          <Button size="sm" variant="outline" onClick={onRetry}>
            Retry
          </Button>
        </div>
      ) : !entries.length ? (
        <p className="text-sm text-ops-foreground/60">No setting changes have been recorded yet.</p>
      ) : (
        <ul className="divide-y divide-ops-foreground/10">
          {entries.map((entry) => (
            <li key={entry.id} className="py-3 text-sm">
              <p className="font-medium">
                {entry.actor?.name || "Admin"} · {formatAdminDateTime(entry.changedAt)}
              </p>
              {entry.reason ? <p className="text-ops-foreground/60">{entry.reason}</p> : null}
              <ul className="mt-1 text-ops-foreground/70">
                {entry.changes.map((change) => (
                  <li key={change.key}>
                    {change.label || change.key}: {String(change.before ?? "—")} →{" "}
                    {String(change.after ?? "—")}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  );
}

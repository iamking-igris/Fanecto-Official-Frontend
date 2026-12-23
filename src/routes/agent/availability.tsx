import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getAgentAvailability, saveAgentAvailability } from "@/api/services/agent-availability";
import { PageHeader } from "@/components/fanecto/page-header";
import { WeekToggle } from "@/components/fanecto/kit";
import { Loading } from "@/components/fanecto/loading";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  agentAvailabilitySaveBody,
  agentAvailabilitySaveError,
  emptyAgentAvailabilityForm,
  type AgentAvailabilityForm,
} from "@/lib/fanecto/agent-availability";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";

export const Route = createFileRoute("/agent/availability")({
  component: () => (
    <RoleGate allow={["agent"]}>
      <View />
    </RoleGate>
  ),
});

function View() {
  const user = useCurrentFanectoUser();
  const [form, setForm] = useState<AgentAvailabilityForm>(emptyAgentAvailabilityForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getAgentAvailability()
      .then((row) => {
        if (!active) return;
        setForm(row);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load your availability.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const validation = agentAvailabilitySaveError(form.on, form.days);
  const areas = form.serviceAreas.length ? form.serviceAreas : user?.serviceAreas ?? [];

  async function save() {
    const problem = agentAvailabilitySaveError(form.on, form.days);
    if (problem) {
      toast.error(problem);
      return;
    }
    setSaving(true);
    setSaved(false);
    try {
      const persisted = await saveAgentAvailability(agentAvailabilitySaveBody(form));
      setForm(persisted);
      setSaved(true);
      toast.success("Availability saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save availability.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <PageHeader
        kicker="Calendar"
        title="Availability"
        description="Let seekers know you are taking new enquiries this week. This is a signal, not a booking system."
      />
      {loading ? <Loading /> : null}
      {error ? (
        <div className="space-y-2">
          <p role="alert" className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" size="sm" onClick={() => setAttempt((n) => n + 1)}>
            Retry
          </Button>
        </div>
      ) : null}
      {!loading && !error ? (
        <div className="surface space-y-4 p-5">
          <label className="flex items-center justify-between gap-3 text-sm">
            <span>{form.on ? "Accepting enquiries" : "Away"}</span>
            <Switch
              checked={form.on}
              onCheckedChange={(on) => {
                setSaved(false);
                setForm((current) => ({ ...current, on }));
              }}
            />
          </label>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">This week</p>
          <WeekToggle
            value={form.days}
            onChange={(days) => {
              setSaved(false);
              setForm((current) => ({ ...current, days: days as AgentAvailabilityForm["days"] }));
            }}
          />
          <div>
            <label htmlFor="availability-notes" className="text-sm font-medium">
              Notes
            </label>
            <Textarea
              id="availability-notes"
              className="mt-1.5"
              maxLength={1000}
              value={form.notes}
              onChange={(e) => {
                setSaved(false);
                setForm((current) => ({ ...current, notes: e.target.value }));
              }}
              placeholder="Optional note for landlords and seekers"
            />
          </div>
          {areas.length ? (
            <p className="text-sm text-muted-foreground">Areas: {areas.join(", ")}</p>
          ) : null}
          {validation ? (
            <p role="alert" className="text-sm text-destructive">{validation}</p>
          ) : null}
          {saved ? (
            <p role="status" className="text-sm text-primary">Saved. Reloading this page keeps the same schedule.</p>
          ) : null}
          <Button type="button" disabled={saving || Boolean(validation)} onClick={() => void save()}>
            {saving ? "Saving…" : "Save availability"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

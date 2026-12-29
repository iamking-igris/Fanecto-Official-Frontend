import { compareText } from "@/lib/fanecto/safe-order";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/fanecto/page-header";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatNaira } from "@/lib/fanecto/format";
import {
  DAY_KEYS,
  DAY_LABELS,
  DAY_SHORT,
  canOpenAvailability,
  countConfiguredDays,
  countSlots,
  formatSlot,
  isDuplicateArea,
  normalizeAreaName,
  resolveAvailability,
  validateSlot,
} from "@/lib/fanecto/inspector-availability";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { AvailabilityTimeSlot, DayKey } from "@/lib/fanecto/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/inspector/availability")({
  component: () => (
    <RoleGate allow={["inspector"]}>
      <AvailabilityCenter />
    </RoleGate>
  ),
});

function nid() {
  return `slot-${Math.random().toString(36).slice(2, 9)}`;
}

function AvailabilityCenter() {
  const user = useCurrentFanectoUser();
  const saveInspectorAvailability = useFanecto((s) => s.saveInspectorAvailability);
  const setInspectorAvailabilityStatus = useFanecto((s) => s.setInspectorAvailabilityStatus);

  const cfg = useMemo(() => resolveAvailability(user), [user]);
  const [selectedDay, setSelectedDay] = useState<DayKey>("mon");
  const [areaInput, setAreaInput] = useState("");
  const [slotEditor, setSlotEditor] = useState<{
    open: boolean;
    day: DayKey;
    editing?: AvailabilityTimeSlot;
  }>({ open: false, day: "mon" });
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("12:00");
  const [slotError, setSlotError] = useState<string | null>(null);
  const [copyOpen, setCopyOpen] = useState(false);
  const [copyTargets, setCopyTargets] = useState<DayKey[]>([]);
  const [saving, setSaving] = useState(false);
  const saveLock = useRef(false);

  async function save<T>(work: () => Promise<T>): Promise<T | undefined> {
    if (saveLock.current) return;
    saveLock.current = true;
    setSaving(true);
    try { return await work(); }
    finally { saveLock.current = false; setSaving(false); }
  }

  if (!user) return null;

  const day = cfg.week[selectedDay];
  const configuredDays = countConfiguredDays(cfg.week);
  const totalSlots = countSlots(cfg.week);
  const gate = canOpenAvailability(cfg);
  const displayStatus =
    cfg.status === "open" && gate.ok
      ? "open"
      : cfg.status === "paused"
        ? "paused"
        : "not_configured";

  const isBlankSetup =
    configuredDays === 0 && cfg.serviceAreas.length === 0 && cfg.status !== "open";

  async function persistWeek(dayKey: DayKey, nextDay: typeof day) {
    return save(async () => {
      const res = await saveInspectorAvailability({
        week: { ...cfg.week, [dayKey]: nextDay },
        serviceAreas: cfg.serviceAreas,
        status: cfg.status === "not_configured" && (nextDay.mode === "available" || cfg.serviceAreas.length)
          ? "paused"
          : cfg.status,
      });
      if (!res.ok) toast.error(res.error ?? "Could not save");
      else toast.success("Schedule updated");
      return res.ok;
    });
  }

  function openSlotEditor(d: DayKey, editing?: AvailabilityTimeSlot) {
    setSlotEditor({ open: true, day: d, editing });
    setStart(editing?.start ?? "09:00");
    setEnd(editing?.end ?? "12:00");
    setSlotError(null);
  }

  async function saveSlot() {
    const d = slotEditor.day;
    const current = cfg.week[d];
    const existing = current.slots ?? [];
    const v = validateSlot(start, end, existing, slotEditor.editing?.id);
    if (!v.ok) {
      setSlotError(v.error);
      return;
    }
    let slots: AvailabilityTimeSlot[];
    if (slotEditor.editing) {
      slots = existing.map((s) =>
        s.id === slotEditor.editing!.id ? { ...s, start, end } : s,
      );
    } else {
      slots = [...existing, { id: nid(), start, end }];
    }
    slots = [...slots].sort((a, b) => compareText(a.start, b.start));
    if (await persistWeek(d, { mode: "available", slots })) setSlotEditor({ open: false, day: d });
  }

  function removeSlot(d: DayKey, id: string) {
    const current = cfg.week[d];
    const slots = (current.slots ?? []).filter((s) => s.id !== id);
    persistWeek(d, {
      mode: slots.length ? "available" : "unconfigured",
      slots,
    });
  }

  function markUnavailable(d: DayKey) {
    const current = cfg.week[d];
    persistWeek(d, { mode: "unavailable", slots: current.slots ?? [] });
  }

  async function reenableDay(d: DayKey) {
    const current = cfg.week[d];
    if ((current.slots ?? []).length > 0) {
      persistWeek(d, { mode: "available", slots: current.slots });
    } else {
      if (await persistWeek(d, { mode: "unconfigured", slots: [] })) openSlotEditor(d);
    }
  }

  async function addArea() {
    await save(async () => {
      const name = normalizeAreaName(areaInput);
      if (!name) {
        toast.error("Enter an area name");
        return;
      }
      if (isDuplicateArea(name, cfg.serviceAreas)) {
        toast.error("That area is already on your list");
        return;
      }
      const res = await saveInspectorAvailability({
        serviceAreas: [...cfg.serviceAreas, name],
        week: cfg.week,
        status: cfg.status === "not_configured" ? "paused" : cfg.status,
    });
    if (!res.ok) toast.error(res.error ?? "Could not save");
    else {
      toast.success("Service area added");
      setAreaInput("");
    }
    });
  }

  async function removeArea(name: string) {
    await save(async () => {
      const res = await saveInspectorAvailability({
        serviceAreas: cfg.serviceAreas.filter((a) => a !== name),
        week: cfg.week,
        status: cfg.status,
    });
    if (!res.ok) toast.error(res.error ?? "Could not save");
    else toast.success("Service area removed");
    });
  }

  async function toggleOpen(next: boolean) {
    await save(async () => {
      if (next) {
        const res = await setInspectorAvailabilityStatus("open");
        if (!res.ok) {
          toast.error(res.error ?? "Finish setup first");
          document.getElementById("schedule-section")?.scrollIntoView({ behavior: "smooth" });
          return;
        }
        toast.success("You're open for new inspection requests");
      } else {
        const res = await setInspectorAvailabilityStatus("paused");
        if (!res.ok) toast.error(res.error ?? "Could not update");
        else toast.message("Availability paused — your schedule is saved");
      }
    });
  }

  async function copyToDays() {
    await save(async () => {
      if (!copyTargets.length) {
        toast.error("Choose at least one day");
        return;
      }
      const source = cfg.week[selectedDay];
      if (source.mode !== "available" || !source.slots.length) {
        toast.error("Select a day with hours to copy");
        return;
      }
      const week = { ...cfg.week };
      for (const t of copyTargets) {
        if (t === selectedDay) continue;
        week[t] = {
          mode: "available",
          slots: source.slots.map((s) => ({ ...s, id: nid() })),
        };
      }
      const res = await saveInspectorAvailability({ week, serviceAreas: cfg.serviceAreas, status: cfg.status });
      if (!res.ok) toast.error(res.error ?? "Could not copy");
      else {
        toast.success("Hours copied");
        setCopyOpen(false);
        setCopyTargets([]);
      }
    });
  }

  const statusCopy =
    displayStatus === "open"
      ? {
          label: "Open for new inspections",
          body: "Your availability is enabled. Students can contact you about inspections in the areas you serve.",
        }
      : displayStatus === "paused"
        ? {
            label: "Paused",
            body: "Your saved schedule is preserved, but you're currently not accepting new inspection requests.",
          }
        : {
            label: "Not configured",
            body: "Set up your schedule and service areas before opening availability.",
          };

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-16">
      <PageHeader
        kicker="Inspector"
        title="Availability"
        description="Manage your inspection hours and the areas you serve."
      />

      {/* Status */}
      <section
        className={cn(
          "rounded-2xl border p-4 sm:p-5",
          displayStatus === "open"
            ? "border-emerald-200 bg-emerald-50/60"
            : displayStatus === "paused"
              ? "border-amber-200 bg-amber-50/50"
              : "border-border bg-card",
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Status
            </p>
            <p className="mt-1 font-display text-xl font-medium">{statusCopy.label}</p>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">{statusCopy.body}</p>
          </div>
          <label className="flex items-center gap-3 text-sm">
            <span className="text-muted-foreground">Accepting requests</span>
            <Switch
              checked={displayStatus === "open"}
              onCheckedChange={toggleOpen}
              disabled={saving}
              aria-label="Toggle accepting new inspection requests"
            />
          </label>
        </div>
        {!gate.ok && displayStatus !== "open" ? (
          <p className="mt-3 text-sm text-muted-foreground">
            To open availability you need {gate.missing.join(" and ")}.
          </p>
        ) : null}
      </section>

      {/* Summary metrics — only real numbers */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <SummaryTile label="Working days" value={String(configuredDays)} />
        <SummaryTile label="Time slots" value={String(totalSlots)} />
        <SummaryTile label="Service areas" value={String(cfg.serviceAreas.length)} />
      </div>

      {isBlankSetup ? (
        <section className="rounded-2xl border border-dashed border-border bg-card/60 px-5 py-10 text-center">
          <h2 className="font-display text-2xl font-medium">Your schedule starts here</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Choose when you&apos;re available for property inspections. You can configure different hours for
            different days and update your schedule whenever your plans change.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button
              onClick={() => {
                document.getElementById("schedule-section")?.scrollIntoView({ behavior: "smooth" });
                openSlotEditor(selectedDay);
              }}
            >
              Set up availability
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                document.getElementById("areas-section")?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Configure service areas
            </Button>
          </div>
        </section>
      ) : null}

      {/* Weekly schedule */}
      <section id="schedule-section" className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-medium sm:text-2xl">Weekly schedule</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Set working hours per day. Available slots are when students may request inspections — not confirmed
            bookings.
          </p>
        </div>

        {/* Day selector: horizontal on mobile, grid on desktop */}
        <div className="flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-7 sm:overflow-visible">
          {DAY_KEYS.map((k) => {
            const d = cfg.week[k];
            const hasHours = d.mode === "available" && d.slots.length > 0;
            const unavailable = d.mode === "unavailable";
            const selected = selectedDay === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setSelectedDay(k)}
                className={cn(
                  "flex min-w-[3.25rem] flex-col items-center rounded-xl border px-2 py-2.5 text-center transition-colors sm:min-w-0",
                  selected
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-card hover:bg-secondary/40",
                )}
                aria-pressed={selected}
              >
                <span className="text-xs font-medium">{DAY_SHORT[k]}</span>
                <span
                  className={cn(
                    "mt-1 size-1.5 rounded-full",
                    hasHours ? "bg-primary" : unavailable ? "bg-muted-foreground/40" : "bg-transparent",
                  )}
                  aria-hidden
                />
                <span className="mt-0.5 text-[10px] text-muted-foreground">
                  {hasHours ? `${d.slots.length} slot${d.slots.length === 1 ? "" : "s"}` : unavailable ? "Off" : "—"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected day panel */}
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-medium">{DAY_LABELS[selectedDay]}</h3>
            <div className="flex flex-wrap gap-2">
              {day.mode === "available" && day.slots.length > 0 ? (
                <Button disabled={saving} size="sm" variant="outline" onClick={() => setCopyOpen(true)}>
                  Copy hours…
                </Button>
              ) : null}
              {day.mode !== "unavailable" ? (
                <Button disabled={saving} size="sm" variant="ghost" onClick={() => markUnavailable(selectedDay)}>
                  Mark unavailable
                </Button>
              ) : (
                <Button disabled={saving} size="sm" variant="outline" onClick={() => reenableDay(selectedDay)}>
                  Make available
                </Button>
              )}
            </div>
          </div>

          {day.mode === "unavailable" ? (
            <p className="mt-4 text-sm text-muted-foreground">
              This day is marked unavailable. Your previous hours
              {day.slots.length ? ` (${day.slots.map(formatSlot).join(", ")})` : ""} are kept if you turn it back
              on.
            </p>
          ) : day.mode === "unconfigured" || day.slots.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-border px-4 py-6 text-center">
              <p className="font-medium">No hours added</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add the time periods when you can take inspection appointments on this day.
              </p>
              <Button disabled={saving} className="mt-3" size="sm" onClick={() => openSlotEditor(selectedDay)}>
                Add time slot
              </Button>
            </div>
          ) : (
            <ul className="mt-4 space-y-2">
              {day.slots.map((s) => (
                <li
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-3 py-2.5"
                >
                  <span className="text-sm font-medium tabular-nums">{formatSlot(s)}</span>
                  <div className="flex gap-2">
                    <Button disabled={saving} size="sm" variant="outline" onClick={() => openSlotEditor(selectedDay, s)}>
                      Edit
                    </Button>
                    <Button disabled={saving} size="sm" variant="ghost" onClick={() => removeSlot(selectedDay, s.id)}>
                      Remove
                    </Button>
                  </div>
                </li>
              ))}
              <li>
                <Button disabled={saving} size="sm" variant="outline" className="mt-1" onClick={() => openSlotEditor(selectedDay)}>
                  Add time slot
                </Button>
              </li>
            </ul>
          )}
        </div>
      </section>

      {/* Service areas */}
      <section id="areas-section" className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-medium sm:text-2xl">Areas I serve</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose the locations where you&apos;re available to carry out property inspections.
          </p>
        </div>

        {cfg.serviceAreas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-8 text-center">
            <p className="font-medium">No service areas added yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add the areas where you&apos;re comfortable carrying out inspections so students can understand where you
              operate.
            </p>
          </div>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {cfg.serviceAreas.map((a) => (
              <li
                key={a}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm"
              >
                <span className="truncate">{a}</span>
                <button
                  type="button"
                  className="rounded-full px-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  disabled={saving}
                  aria-label={`Remove ${a}`}
                  onClick={() => removeArea(a)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            disabled={saving}
            maxLength={120}
            value={areaInput}
            onChange={(e) => setAreaInput(e.target.value)}
            placeholder="e.g. Yaba, Akoka, Surulere"
            className="min-h-11 flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addArea();
              }
            }}
            aria-label="Service area name"
          />
          <Button disabled={saving} className="min-h-11 sm:w-auto" onClick={addArea}>
            Add service area
          </Button>
        </div>
      </section>

      {/* Fee context — read only */}
      <section className="rounded-2xl border border-border bg-secondary/30 p-4 text-sm">
        <p className="font-medium">Inspection fee (profile)</p>
        <p className="mt-1 text-muted-foreground">
          {user.inspectionFee != null ? formatNaira(user.inspectionFee) + " is listed on older profiles as a single guidance fee." : "No single fixed fee is required — set an optional public range on your profile, then quote each job in chat."} Final amounts are agreed in chat and
          confirmed on a payment request. After a completed report, Fanecto deducts 20% from the inspection fee and you receive 80%. The student pays your quoted fee with no extra platform charge.
        </p>
      </section>

      {/* Slot editor — dialog desktop / sheet mobile handled via dialog with mobile-friendly classes */}
      <Dialog
        open={slotEditor.open}
        onOpenChange={(o) => setSlotEditor((s) => ({ ...s, open: o }))}
      >
        <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {slotEditor.editing ? "Edit time slot" : "Add time slot"} · {DAY_LABELS[slotEditor.day]}
            </DialogTitle>
            <DialogDescription>
              Same-day hours only. End time must be later than start. Slots cannot overlap.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-sm">
              <span className="text-xs text-muted-foreground">Start</span>
              <Input
                type="time"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="min-h-11"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-xs text-muted-foreground">End</span>
              <Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="min-h-11" />
            </label>
          </div>
          {slotError ? (
            <p className="text-sm text-red-700" role="alert">
              {slotError}
            </p>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSlotEditor((s) => ({ ...s, open: false }))}>
              Cancel
            </Button>
            <Button onClick={saveSlot} disabled={saving}>
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet open={copyOpen} onOpenChange={setCopyOpen}>
        <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-2xl">
          <SheetHeader className="text-left">
            <SheetTitle>Copy hours from {DAY_LABELS[selectedDay]}</SheetTitle>
          </SheetHeader>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose target days. Existing hours on those days will be replaced.
          </p>
          <ul className="mt-4 space-y-2">
            {DAY_KEYS.filter((k) => k !== selectedDay).map((k) => (
              <li key={k}>
                <label className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={copyTargets.includes(k)}
                    onChange={(e) => {
                      setCopyTargets((prev) =>
                        e.target.checked ? [...prev, k] : prev.filter((x) => x !== k),
                      );
                    }}
                  />
                  {DAY_LABELS[k]}
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2">
            <Button disabled={saving} className="min-h-11" onClick={copyToDays}>
              Copy hours
            </Button>
            <Button className="min-h-11" variant="outline" onClick={() => setCopyOpen(false)}>
              Cancel
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card px-3 py-3 text-center sm:px-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-display text-2xl tabular-nums">{value}</p>
    </div>
  );
}

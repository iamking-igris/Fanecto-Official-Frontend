import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/fanecto/format";
import {
  defaultSuggestTimeForm,
  inspectionRescheduleView,
  suggestedScheduledAtFromForm,
} from "@/lib/fanecto/inspection-reschedule";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { Inspection, Role } from "@/lib/fanecto/types";

export function SuggestInspectionTimeDialog({
  inspection,
  open,
  onOpenChange,
}: {
  inspection: Inspection;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const suggestInspectionTime = useFanecto((s) => s.suggestInspectionTime);
  const defaults = defaultSuggestTimeForm(inspection);
  const [date, setDate] = useState(defaults.date);
  const [time, setTime] = useState(defaults.time);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const resetFromInspection = () => {
    const next = defaultSuggestTimeForm(inspection);
    setDate(next.date);
    setTime(next.time);
    setNote("");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) resetFromInspection();
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Suggest another time</DialogTitle>
          <DialogDescription>
            Pick a date and time that works for this visit. The other people on this inspection can
            accept it or suggest a different slot.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {inspection.scheduledAt ? (
            <p className="text-sm text-muted-foreground">
              Current appointment: {formatDateTime(inspection.scheduledAt)}
            </p>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`suggest-date-${inspection.id}`}>Date</Label>
              <Input
                id={`suggest-date-${inspection.id}`}
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`suggest-time-${inspection.id}`}>Time</Label>
              <Input
                id={`suggest-time-${inspection.id}`}
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`suggest-note-${inspection.id}`}>Note (optional)</Label>
            <Textarea
              id={`suggest-note-${inspection.id}`}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Keys available later, tenant at work, etc."
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button
            disabled={busy}
            onClick={async () => {
              const iso = suggestedScheduledAtFromForm(date, time);
              if (!iso) {
                toast.error("Choose a valid date and time.");
                return;
              }
              setBusy(true);
              const result = await suggestInspectionTime(inspection.id, iso, note);
              setBusy(false);
              if (!result.ok) {
                toast.error(result.error ?? "Could not suggest a time.");
                return;
              }
              toast.success("Suggested another time — waiting for confirmation");
              onOpenChange(false);
            }}
          >
            {busy ? "Sending…" : "Send suggestion"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function InspectionReschedulePanel({
  inspection,
  compact = false,
}: {
  inspection: Inspection;
  compact?: boolean;
}) {
  const user = useCurrentFanectoUser();
  const acceptSuggestedInspectionTime = useFanecto((s) => s.acceptSuggestedInspectionTime);
  const view = inspectionRescheduleView(inspection, user);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [accepting, setAccepting] = useState(false);

  if (!view.pending && !view.canSuggest && !view.showMessageInspector) return null;

  return (
    <div className="space-y-3">
      {view.pending ? (
        <div
          className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-3"
          role="status"
        >
          <p className="text-sm font-medium">{view.statusCopy}</p>
          <p className="text-sm text-muted-foreground">
            {view.suggestedByLabel} suggested{" "}
            {view.suggestedAt ? formatDateTime(view.suggestedAt) : "a new time"}
            {inspection.scheduledAt ? ` · currently ${formatDateTime(inspection.scheduledAt)}` : ""}
          </p>
          {view.note ? <p className="text-sm">{view.note}</p> : null}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {view.canAccept ? (
          <Button
            size={compact ? "sm" : "default"}
            disabled={accepting}
            onClick={async () => {
              setAccepting(true);
              const result = await acceptSuggestedInspectionTime(inspection.id);
              setAccepting(false);
              if (!result.ok) toast.error(result.error ?? "Could not accept the suggested time.");
              else toast.success("New inspection time accepted");
            }}
          >
            {accepting ? "Accepting…" : "Accept new time"}
          </Button>
        ) : null}
        {view.canSuggest ? (
          <Button
            size={compact ? "sm" : "default"}
            variant={view.canAccept ? "outline" : "ghost"}
            onClick={() => setSuggestOpen(true)}
          >
            Suggest another time
          </Button>
        ) : null}
        {view.showMessageInspector ? (
          <MessageInspectorButton inspection={inspection} size={compact ? "sm" : "default"} />
        ) : null}
      </div>

      <SuggestInspectionTimeDialog
        inspection={inspection}
        open={suggestOpen}
        onOpenChange={setSuggestOpen}
      />
    </div>
  );
}

export function MessageInspectorButton({
  inspection,
  size = "sm",
}: {
  inspection: Inspection;
  size?: "sm" | "default";
}) {
  const user = useCurrentFanectoUser();
  const openInspectorChat = useFanecto((s) => s.openInspectorChat);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const view = inspectionRescheduleView(inspection, user);
  if (!view.showMessageInspector) return null;

  const label = user?.role === "inspector" ? "Message landlord or agent" : "Message inspector";

  return (
    <Button
      size={size}
      variant="outline"
      disabled={busy}
      onClick={async () => {
        const existing = inspection.inspectorConversationId;
        const go = (conversationId: string) => {
          void navigate(inboxNavigation(user?.role, conversationId));
        };
        if (existing) {
          go(existing);
          return;
        }
        setBusy(true);
        const result = await openInspectorChat(inspection.id);
        setBusy(false);
        if (!result.ok || !result.conversationId) {
          toast.error(result.error ?? "Could not open inspector chat.");
          return;
        }
        go(result.conversationId);
      }}
    >
      {busy ? "Opening chat…" : label}
    </Button>
  );
}

function inboxNavigation(role: Role | undefined, conversationId: string) {
  if (role === "landlord") return { to: "/landlord/messages" as const, search: { c: conversationId } };
  if (role === "agent") return { to: "/agent/messages" as const, search: { c: conversationId } };
  if (role === "inspector") return { to: "/inspector/messages" as const, search: { c: conversationId } };
  if (role === "admin") return { to: "/admin/communications" as const, search: { id: conversationId } };
  return { to: "/messages" as const, search: { c: conversationId } };
}

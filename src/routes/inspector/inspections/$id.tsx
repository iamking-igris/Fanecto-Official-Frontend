import { Loading } from "@/components/fanecto/loading";
import { inspectionProperty, inspectionDisplay } from "@/lib/fanecto/inspection-display";
import { useInspectionDetail } from "@/lib/fanecto/use-inspection-detail";
import { InspectionPreview } from "@/components/fanecto/inspection-preview";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useMemo, useRef, useState } from "react";
import { getUploadReadUrl, uploadFile, PROPERTY_VIDEO_ACCEPT } from "@/api/services/uploads";
import { InspectionMedia, InspectionMediaNotice } from "@/components/fanecto/inspection-media";
import { ListingPhoto } from "@/components/fanecto/listing-photo";
import { listingCoverPhoto } from "@/lib/fanecto/listing-image";
import { InspectionPill } from "@/components/fanecto/status-pill";
import { FundsStatusBanner, LockedChatBanner } from "@/components/fanecto/inspection-status-banners";
import {
  CancelInspectionButton,
  InspectionRefundNotice,
} from "@/components/fanecto/cancel-inspection-dialog";
import { InspectionReschedulePanel } from "@/components/fanecto/inspection-reschedule";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime, formatNaira, formatPlace } from "@/lib/fanecto/format";
import { useFanecto } from "@/lib/fanecto/store";
import { INSPECTION_DISCLAIMER, type InspectionReport } from "@/lib/fanecto/types";
import { cn } from "@/lib/utils";
import { ReportDisputeButton } from "@/components/fanecto/report-dispute";

export const Route = createFileRoute("/inspector/inspections/$id")({
  component: function Comp() {
    const { id } = Route.useParams();
    return (
      <RoleGate allow={["inspector"]}>
        <View key={id} id={id} />
      </RoleGate>
    );
  },
});

const CHOICE = ["Good", "Fair", "Poor", "Not available", "Not inspected", "Not tested"] as const;

function emptyReport(): InspectionReport {
  return {
    roomsChecked: [],
    conditionSummary: "",
    utilities: "",
    visibleIssues: [],
    listingVsObserved: "",
    notes: "",
    evidence: [],
    evidenceKeys: [],
    disclaimer: INSPECTION_DISCLAIMER,
    propertyType: "",
    generalCondition: "",
    matchesListing: "",
    accessible: "",
    water: {},
    electricity: {},
    interior: { living: {}, bedroom: {}, kitchen: {}, bathroom: {} },
    environment: {},
    security: {},
    presentDuring: "",
    photos: [],
    isDraft: true,
  };
}

function View({ id }: { id: string }) {
  const detail = useInspectionDetail(id);
  const inspection = useFanecto((s) => s.inspections.find((i) => i.id === id && i.inspectorId === s.sessionUserId));
  const cachedProperty = useFanecto((s) => s.properties.find((p) => p.id === inspection?.propertyId));
  const client = useFanecto((s) => s.users.find((u) => u.id === inspection?.seekerId));
  const conversations = useFanecto((s) => s.conversations);
  const declineInspection = useFanecto((s) => s.declineInspection);
  const saveDraft = useFanecto((s) => s.saveInspectionReportDraft);
  const completeInspection = useFanecto((s) => s.completeInspection);
  const createInspectionQuote = useFanecto((s) => s.createInspectionQuote);
  const allQuotes = useFanecto((s) => s.inspectionQuotes);
  const existingQuotes = useMemo(() => allQuotes.filter((q) => q.inspectionId === id), [allQuotes, id]);

  const [declineOpen, setDeclineOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [qFee, setQFee] = useState("");
  const [qTransport, setQTransport] = useState("0");
  const [qWhen, setQWhen] = useState("");
  const [qNote, setQNote] = useState("");
  const [report, setReport] = useState<InspectionReport>(() => inspection?.report ?? emptyReport());
  const [section, setSection] = useState(0);
  const [uploading, setUploading] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const mediaLock = useRef(false);
  const submitLock = useRef(false);

  const conv = useMemo(
    () =>
      conversations.find(
        (c) =>
          c.inspectionId === id &&
          c.id !== inspection?.inspectorConversationId &&
          (!inspection?.seekerId || c.participantIds.includes(inspection.seekerId)),
      ),
    [conversations, id, inspection?.inspectorConversationId, inspection?.seekerId],
  );

  if (detail.loading) return <Loading />;
  if (detail.error || !inspection) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">{detail.error ?? "Inspection unavailable."}</p>
        <Button variant="outline" onClick={detail.retry}>Try again</Button>
        <Button asChild variant="outline">
          <Link to="/inspector/inspections">Back to jobs</Link>
        </Button>
      </div>
    );
  }

  const property = inspectionProperty(inspection, cachedProperty);
  const { quote, total, split, when, proposed } = inspectionDisplay(inspection, existingQuotes);
  const conversationId = inspection.conversationId ?? conv?.id;
  const canDecline = inspection.status === "requested" && !quote && !inspection.paidAt;
  const awaitingAuth = inspection.status === "awaiting_property_authorization";
  const canStart =
    ["confirmed", "scheduled"].includes(inspection.status) &&
    inspection.propertyAuthorizationStatus === "approved" && Boolean(inspection.paidAt);
  const canSubmitReport = ["confirmed", "scheduled", "in_progress"].includes(inspection.status) &&
    inspection.propertyAuthorizationStatus === "approved" && Boolean(inspection.paidAt);
  const isDone = ["report_ready", "completed", "settlement_pending", "settled"].includes(
    inspection.status,
  );

  const sections = [
    "Property basics",
    "Water",
    "Electricity",
    "Interior",
    "Environment",
    "Security & access",
    "Notes & evidence",
    "Review",
  ];

  function setField(path: string, value: string) {
    setReport((r) => {
      const next = { ...r };
      if (path.startsWith("water.")) {
        next.water = { ...next.water, [path.slice(6)]: value };
      } else if (path.startsWith("electricity.")) {
        next.electricity = { ...next.electricity, [path.slice(12)]: value };
      } else if (path.startsWith("env.")) {
        next.environment = { ...next.environment, [path.slice(4)]: value };
      } else if (path.startsWith("sec.")) {
        next.security = { ...next.security, [path.slice(4)]: value };
      } else if (path.startsWith("int.")) {
        const [, area, key] = path.split(".");
        next.interior = {
          ...next.interior,
          [area]: { ...(next.interior as any)?.[area], [key]: value },
        };
      } else {
        (next as any)[path] = value;
      }
      return next;
    });
  }

  const mediaReport = isDone ? inspection.report ?? report : report;

  async function attachMedia(files: File[], video: boolean) {
    if (mediaLock.current || submitLock.current || isDone || !files.length) return;
    if (!video && (report.evidenceKeys?.length ?? 0) + files.length > 20) {
      toast.error("Choose at most 20 inspection photos.");
      return;
    }
    mediaLock.current = true;
    setUploading(video ? "Uploading video…" : "Uploading photos…");
    try {
      let added = 0;
      for (const file of files) {
        try {
          if (!video && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size < 1 || file.size > 10 * 1024 * 1024)) {
            throw new Error("Choose JPEG, PNG or WebP photos up to 10 MB.");
          }
          const uploaded = await uploadFile(file, video ? "inspection_video" : "inspection_photo");
          if (!uploaded.access_url) throw new Error("Upload did not return a preview. Try again.");
          setReport(r => video
            ? { ...r, videoKey: uploaded.object_key, videoUrl: uploaded.access_url! }
            : { ...r, evidenceKeys: [...(r.evidenceKeys ?? []), uploaded.object_key], evidence: [...r.evidence, uploaded.access_url!] });
          added++;
        } catch (err) {
          toast.error(`${file.name}: ${err instanceof Error ? err.message : "Upload failed. Select it again."}`);
        }
      }
      if (added) toast.success(video ? "Video uploaded" : `${added} photo(s) uploaded`);
    } finally {
      mediaLock.current = false;
      setUploading(null);
    }
  }

  async function refreshDraftMedia(key: string | undefined, index?: number) {
    if (!key) { toast.error("This file was not uploaded. Remove it and upload again."); return; }
    try {
      const { url } = await getUploadReadUrl(key);
      setReport(r => index === undefined
        ? (r.videoKey === key ? { ...r, videoUrl: url } : r)
        : { ...r, evidence: r.evidence.map((old, i) => r.evidenceKeys?.[i] === key ? url : old) });
    } catch { toast.error("Could not refresh the media link. Please retry."); }
  }

  function validateForSubmit(): string | null {
    if (mediaLock.current) return "Wait for the media uploads to finish.";
    if (report.evidence.length !== (report.evidenceKeys?.length ?? 0) || Boolean(report.videoUrl) !== Boolean(report.videoKey)) {
      return "Remove any old, unsaved media and upload it again.";
    }
    if (!report.generalCondition) return "Please set general condition.";
    if (!report.water?.status) return "Please complete the water assessment.";
    if (!report.electricity?.available) return "Please complete the electricity assessment.";
    if (!report.notes?.trim()) return "Overall inspection notes are required.";
    return null;
  }

  function handleSaveDraft() {
    if (mediaLock.current) return;
    const result = saveDraft(id, report);
    if (result.ok) toast.success("Draft saved");
    else toast.error(result.error ?? "Could not save draft");
  }

  async function handleSubmit() {
    if (submitLock.current) return;
    const err = validateForSubmit();
    if (err) {
      toast.error(err);
      return;
    }
    const finalReport: InspectionReport = {
      ...report,
      conditionSummary: report.conditionSummary || report.generalCondition || "See checklist",
      utilities: [
        report.water?.status && `Water: ${report.water.status}`,
        report.electricity?.condition && `Power: ${report.electricity.condition}`,
      ]
        .filter(Boolean)
        .join(". "),
      listingVsObserved: report.matchesListing
        ? `Matches listing: ${report.matchesListing}`
        : report.listingVsObserved,
      roomsChecked: report.roomsChecked.length
        ? report.roomsChecked
        : ["Living area", "Bedroom", "Kitchen", "Bathroom"],
      evidence: report.evidence,
      isDraft: false,
      disclaimer: INSPECTION_DISCLAIMER,
    };
    submitLock.current = true;
    setSubmitting(true);
    try {
      const r = await completeInspection(id, finalReport);
      if (!r.ok) { toast.error(r.error ?? "Could not submit report"); return; }
      setSubmitOpen(false);
      setShowReport(false);
      toast.success("Inspection report submitted");
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  function ChoiceRow({
    label,
    value,
    onChange,
    options = CHOICE as unknown as string[],
    readOnly = false,
  }: {
    label: string;
    value?: string;
    onChange: (v: string) => void;
    options?: string[];
    readOnly?: boolean;
  }) {
    if (readOnly) {
      return (
        <div className="rounded-lg bg-secondary/50 px-3 py-2 text-sm">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="font-medium">{value?.trim() ? value : "Not provided"}</p>
        </div>
      );
    }
    return (
      <div className="space-y-2">
        <Label>{label}</Label>
        <div className="flex flex-wrap gap-2">
          {options.map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => onChange(o)}
              className={cn(
                "min-h-10 rounded-full border px-3 text-sm transition-colors",
                value === o
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-secondary",
              )}
            >
              {o}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Inspection job
          </p>
          <h1 className="font-display text-2xl font-medium">{property.title}</h1>
          <p className="text-sm text-muted-foreground">
            {formatPlace(property.area, property.city) || "Not set"}
          </p>
        </div>
        <InspectionPill status={inspection.status} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="space-y-3 p-4 lg:col-span-2">
          {property.images[0] ? (
            <ListingPhoto
              photo={listingCoverPhoto(property) ?? { url: property.images[0] }}
              alt=""
              size="medium"
              sizes="(max-width: 768px) 100vw, 640px"
              width={1280}
              height={720}
              className="aspect-[16/9] w-full rounded-xl object-cover"
            />
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Client</p>
              <p className="font-medium">{inspection.seekerName ?? client?.displayName ?? "Student"}</p>
              <p className="text-sm text-muted-foreground capitalize">{client?.role ?? "Student"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{proposed ? "Proposed appointment" : "Appointment"}</p>
              <p className="font-medium">
                {when ? formatDateTime(when) : "To confirm"}
              </p>
            </div>
          </div>
          {property.listingAvailable ? <Button asChild variant="outline" size="sm">
            <Link
              to="/properties/$id"
              params={{ id: property.id }}
              search={{ from: `/inspector/inspections/${id}` }}
            >
              View property
            </Link>
          </Button> : null}
        </Card>

        <Card className="space-y-3 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Fee breakdown
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>{!inspection.paidAt && quote ? "Quoted student total" : "Student total"}</span>
              <span className="tabular-nums font-medium">{total != null ? formatNaira(total) : "Not quoted"}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Fanecto fee (20%, deducted)</span>
              <span className="tabular-nums">{split ? formatNaira(split.fanecto) : "—"}</span>
            </div>
            <div className="flex justify-between border-t pt-2 font-medium">
              <span>You receive (80%)</span>
              <span className="tabular-nums">{split ? formatNaira(split.inspector) : "—"}</span>
            </div>
          </div>
          {inspection.payoutStatus ? (
            <p className="text-xs text-muted-foreground">
              Payout: {inspection.payoutStatus}
              {inspection.reportStatus ? ` · Report: ${inspection.reportStatus}` : ""}
            </p>
          ) : null}
        </Card>
      </div>

      {["requested", "payment_pending"].includes(inspection.status) && !inspection.chatUnlocked ? (
        <Card className="space-y-3 p-4">
          <p className="font-medium">{quote ? "Quote sent" : "Send a quote"}</p>
          <p className="text-sm text-muted-foreground">
            Set your inspection fee, transport cost, and appointment time. The student pays your quoted total. Fanecto deducts 20% from your payout, and you receive 80%.
          </p>
          {quote ? (
            <p className="text-sm text-muted-foreground">{quote.status === "awaiting_student" ? "Waiting for the student to accept your quote." : "Waiting for payment confirmation."}</p>
          ) : (
            <Button size="sm" onClick={() => setQuoteOpen(true)}>
              Send quote
            </Button>
          )}
        </Card>
      ) : null}

      {canDecline ? (
        <Button variant="outline" onClick={() => setDeclineOpen(true)}>Decline request</Button>
      ) : null}
      <CancelInspectionButton inspectionId={id} size="default" />
      {["cancelled", "access_declined", "no_show"].includes(inspection.status) ? (
        <InspectionRefundNotice inspection={inspection} />
      ) : null}

      {awaitingAuth ? (
        <Card className="space-y-2 p-4">
          <p className="font-medium">Waiting for property authorization</p>
          <p className="text-sm text-muted-foreground">
            Payment is confirmed. The landlord or authorized agent must approve access before the appointment is
            confirmed. You cannot start the inspection or submit a report yet.
          </p>
        </Card>
      ) : null}

      <InspectionReschedulePanel inspection={inspection} />

      {inspection.status === "access_declined" ? (
        <Card className="p-4 text-sm text-muted-foreground">
          Property access was not authorized. This inspection cannot proceed.
        </Card>
      ) : null}

      {canSubmitReport || isDone || canStart || (conversationId && inspection.chatUnlocked) ? (
        <Card className="flex flex-wrap gap-2 p-4">
          {canStart ? (
            <Button
              variant="outline"
              onClick={async () => {
                const r = await useFanecto.getState().startInspection(id);
                if (!r.ok) toast.error(r.error ?? "Could not start inspection.");
                else toast.success("Inspection marked in progress");
              }}
            >
              Start inspection
            </Button>
          ) : null}
          {canSubmitReport ? (
            <Button
              onClick={() => {
                setReport(inspection.report ?? emptyReport());
                setShowReport(true);
                setSection(0);
              }}
            >
              Submit inspection
            </Button>
          ) : null}
          {isDone && inspection.report ? (
            <Button variant="outline" onClick={() => { setReport(inspection.report!); setShowReport(true); setSection(0); }}> 
              View report
            </Button>
          ) : null}
          {conversationId && inspection.chatUnlocked ? (
            <Button asChild variant="outline">
              <Link to="/inspector/messages" search={{ c: conversationId }}>
                Message client
              </Link>
            </Button>
          ) : null}
          <ReportDisputeButton
            context={{
              type: "dispute",
              category: "inspection",
              inspectionId: id,
              propertyId: inspection.propertyId,
              againstUserId: inspection.seekerId,
              subject: "Inspection dispute",
            }}
          />
        </Card>
      ) : null}

      {detail.reportError ? <Card className="p-4 space-y-2"><p role="alert">{detail.reportError}</p><Button variant="outline" onClick={detail.retry}>Retry report</Button></Card> : null}
      {!inspection.chatUnlocked && inspection.status !== "declined" ? (
        <LockedChatBanner role="inspector" hasQuote={!!quote} />
      ) : null}
      <FundsStatusBanner inspection={inspection} role="inspector" />

      {inspection.status === "declined" ? (
        <Card className="p-4 text-sm">
          <p className="font-medium">Student declined this price.</p>
          <p className="mt-1 text-muted-foreground">No payment was taken. This job is closed.</p>
        </Card>
      ) : null}

      {/* Quote modal */}
      <Dialog open={quoteOpen} onOpenChange={setQuoteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send inspection quote</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <label className="block space-y-1">
              <span className="text-xs text-muted-foreground">Appointment</span>
              <Input type="datetime-local" value={qWhen} onChange={(e) => setQWhen(e.target.value)} className="min-h-11" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-muted-foreground">Inspection fee (₦)</span>
              <Input inputMode="numeric" value={qFee} onChange={(e) => setQFee(e.target.value.replace(/\D/g, ""))} className="min-h-11" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-muted-foreground">Transport (₦)</span>
              <Input inputMode="numeric" value={qTransport} onChange={(e) => setQTransport(e.target.value.replace(/\D/g, ""))} className="min-h-11" />
            </label>
      <InspectionPreview fee={Number(qFee)} transport={Number(qTransport)} />
            <label className="block space-y-1">
              <span className="text-xs text-muted-foreground">Note</span>
              <Input value={qNote} onChange={(e) => setQNote(e.target.value)} maxLength={200} className="min-h-11" />
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQuoteOpen(false)}>Cancel</Button>
            <Button
              onClick={async () => {
                if (!qWhen) { toast.error("Choose a date and time"); return; }
                const fee = Number(qFee);
                if (!Number.isFinite(fee) || fee < 1) { toast.error("Enter a valid fee"); return; }
                const res = await createInspectionQuote({
                  inspectionId: id,
                  scheduledAt: new Date(qWhen).toISOString(),
                  inspectionFee: fee,
                  transportFee: Number(qTransport) || 0,
                  note: qNote || undefined,
                });
                if (!res.ok) toast.error(res.error ?? "Could not send");
                else {
                  toast.success("Quote sent. The student will see it under Payments.");
                  setQuoteOpen(false);
                }
              }}
            >
              Send quote
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Decline modal */}
      <Dialog open={declineOpen} onOpenChange={setDeclineOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Decline inspection?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This will notify the student that you cannot accept this unpaid request. No payment has been made.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeclineOpen(false)}>
              Keep request
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                const r = await declineInspection(id);
                if (!r.ok) {
                  toast.error(r.error ?? "Could not decline.");
                  return;
                }
                setDeclineOpen(false);
                toast.success("Inspection declined");
              }}
            >
              Decline inspection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Report workflow */}
      {showReport ? (
        <Card className="space-y-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-medium">Inspection report</h2>
              <p className="text-sm text-muted-foreground">
                {isDone ? "Submitted — read only" : `Section ${section + 1} of ${sections.length}: ${sections[section]}`}
              </p>
            </div>
            {!isDone ? (
              <Button variant="outline" size="sm" disabled={!!uploading || submitting} onClick={handleSaveDraft}>
                Save progress
              </Button>
            ) : null}
          </div>

          {!isDone ? (
            <div className="flex gap-1 overflow-x-auto pb-1">
              {sections.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSection(i)}
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium",
                    i === section ? "bg-primary text-primary-foreground" : "bg-secondary",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          ) : null}

          <div className="space-y-4">
            {(isDone || section === 0) && (
              <div className="space-y-4">
                {!isDone && <h3 className="font-medium">Property basics</h3>}
                {isDone && <h3 className="font-medium">Property basics</h3>}
                <ChoiceRow
                  label="Property type"
                  value={report.propertyType}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("propertyType", v)}
                  options={["Self-contained", "Mini-flat", "1 bedroom", "2 bedroom", "3 bedroom", "Duplex", "Other"]}
                />
                <ChoiceRow
                  label="General condition"
                  value={report.generalCondition}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("generalCondition", v)}
                  options={["Excellent", "Good", "Fair", "Poor"]}
                />
                <ChoiceRow
                  label="Condition matches listing"
                  value={report.matchesListing}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("matchesListing", v)}
                  options={["Yes", "Partially", "No"]}
                />
                <ChoiceRow
                  label="Property accessible during inspection"
                  value={report.accessible}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("accessible", v)}
                  options={["Yes", "No"]}
                />
              </div>
            )}

            {(isDone || section === 1) && (
              <div className="space-y-4">
                <h3 className="font-medium">Water</h3>
                <ChoiceRow label="Running water" value={report.water?.status} onChange={(v) => !isDone && setField("water.status", v)} />
                <ChoiceRow
                  label="Water source"
                  value={report.water?.source}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("water.source", v)}
                  options={["Borehole", "Public supply", "Well", "Water tank", "Other"]}
                />
                <ChoiceRow
                  label="Availability"
                  value={report.water?.availability}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("water.availability", v)}
                  options={["Consistent", "Intermittent", "Unavailable"]}
                />
                <ChoiceRow label="Water pressure" value={report.water?.pressure} onChange={(v) => !isDone && setField("water.pressure", v)} />
                <div>
                  <Label>Water notes</Label>
                  <Textarea
                    className="mt-1"
                    disabled={isDone}
                    value={report.water?.notes ?? ""}
                    onChange={(e) => setField("water.notes", e.target.value)}
                  />
                </div>
              </div>
            )}

            {(isDone || section === 2) && (
              <div className="space-y-4">
                <h3 className="font-medium">Electricity</h3>
                <ChoiceRow
                  label="Electricity available"
                  value={report.electricity?.available}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("electricity.available", v)}
                  options={["Yes", "No"]}
                />
                <ChoiceRow
                  label="Power condition observed"
                  value={report.electricity?.condition}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("electricity.condition", v)}
                  options={["Good", "Fair", "Poor"]}
                />
                <ChoiceRow
                  label="Backup power"
                  value={report.electricity?.backup}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("electricity.backup", v)}
                  options={["Generator", "Inverter", "Solar", "None", "Other"]}
                />
                <ChoiceRow
                  label="Meter"
                  value={report.electricity?.meter}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("electricity.meter", v)}
                  options={["Prepaid", "Postpaid", "Unknown"]}
                />
                <ChoiceRow
                  label="Electrical fittings"
                  value={report.electricity?.fittings}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("electricity.fittings", v)}
                  options={["Good", "Fair", "Poor"]}
                />
              </div>
            )}

            {(isDone || section === 3) && (
              <div className="space-y-4">
                <h3 className="font-medium">Interior</h3>
                {(["living", "bedroom", "kitchen", "bathroom"] as const).map((area) => (
                  <div key={area} className="rounded-xl border p-3 space-y-2">
                    <p className="text-sm font-medium capitalize">{area}</p>
                    <ChoiceRow
                      label="Condition"
                      value={(report.interior as any)?.[area]?.condition}
                  readOnly={isDone}
                      onChange={(v) => !isDone && setField(`int.${area}.condition`, v)}
                    />
                  </div>
                ))}
              </div>
            )}

            {(isDone || section === 4) && (
              <div className="space-y-4">
                <h3 className="font-medium">Environment</h3>
                <ChoiceRow label="Drainage" value={report.environment?.drainage} onChange={(v) => !isDone && setField("env.drainage", v)} options={["Good", "Fair", "Poor", "Not assessed"]} />
                <ChoiceRow label="Road / access" value={report.environment?.roadAccess} onChange={(v) => !isDone && setField("env.roadAccess", v)} options={["Good", "Fair", "Poor"]} />
                <ChoiceRow label="Flooding signs observed" value={report.environment?.floodingSigns} onChange={(v) => !isDone && setField("env.floodingSigns", v)} options={["Yes", "No", "Unknown"]} />
                <ChoiceRow label="Noise" value={report.environment?.noise} onChange={(v) => !isDone && setField("env.noise", v)} options={["Low", "Moderate", "High"]} />
                <ChoiceRow label="General environment" value={report.environment?.general} onChange={(v) => !isDone && setField("env.general", v)} options={["Good", "Fair", "Poor"]} />
              </div>
            )}

            {(isDone || section === 5) && (
              <div className="space-y-4">
                <h3 className="font-medium">Security & access</h3>
                <ChoiceRow label="Property access" value={report.security?.access} onChange={(v) => !isDone && setField("sec.access", v)} options={["Easy", "Moderate", "Difficult"]} />
                <ChoiceRow label="Gate / security observed" value={report.security?.gate} onChange={(v) => !isDone && setField("sec.gate", v)} options={["Good", "Fair", "Poor", "None"]} />
                <ChoiceRow label="General surroundings" value={report.security?.surroundings} onChange={(v) => !isDone && setField("sec.surroundings", v)} options={["Quiet", "Moderate activity", "Busy"]} />
                <div>
                  <Label>Security features observed</Label>
                  <Textarea
                    className="mt-1"
                    disabled={isDone}
                    value={report.security?.featuresObserved ?? ""}
                    onChange={(e) => setField("sec.featuresObserved", e.target.value)}
                    placeholder="What you observed only — not a security certification."
                  />
                </div>
                <ChoiceRow
                  label="Who was present?"
                  value={report.presentDuring}
                  readOnly={isDone}
                  onChange={(v) => !isDone && setField("presentDuring", v)}
                  options={["Landlord", "Agent", "Caretaker", "Other"]}
                />
              </div>
            )}

            {(isDone || section === 6) && (
              <div className="space-y-4">
                <h3 className="font-medium">Overall notes & evidence</h3>
                <div>
                  <Label>Overall inspection notes (required)</Label>
                  <Textarea
                    className="mt-1 min-h-28"
                    disabled={isDone}
                    value={report.notes}
                    onChange={(e) => setField("notes", e.target.value)}
                    placeholder="Anything important that does not fit the checklist."
                  />
                </div>
                <div>
                  <Label>Visible issues (comma-separated)</Label>
                  <Input
                    className="mt-1"
                    disabled={isDone}
                    value={report.visibleIssues.join(", ")}
                    onChange={(e) =>
                      setReport((r) => ({
                        ...r,
                        visibleIssues: e.target.value
                          .split(",")
                          .map((x) => x.trim())
                          .filter(Boolean),
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Inspection photos (up to 20)</Label>
                  {!isDone && <>
                    <p className="text-xs text-muted-foreground">JPEG, PNG or WebP · up to 10 MB each</p>
                    <Input type="file" accept="image/jpeg,image/png,image/webp" multiple
                      disabled={!!uploading || submitting} className="mt-1 cursor-pointer"
                      onChange={e => { const files = Array.from(e.target.files ?? []); e.target.value = ""; void attachMedia(files, false); }} />
                  </>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(mediaReport.evidence ?? []).map((url, index) => (
                      <div key={mediaReport.evidenceKeys?.[index] ?? index} className="relative">
                        <InspectionMedia url={url} compact onRetry={isDone ? detail.retry : () => void refreshDraftMedia(report.evidenceKeys?.[index], index)} />
                        {!isDone && <button type="button" aria-label="Remove photo" disabled={!!uploading || submitting}
                          className="absolute -right-1 -top-1 rounded-full bg-destructive px-1.5 text-xs text-destructive-foreground"
                          onClick={() => setReport(r => ({ ...r, evidence: r.evidence.filter((_, i) => i !== index), evidenceKeys: (r.evidenceKeys ?? []).filter((_, i) => i !== index) }))}>×</button>}
                      </div>
                    ))}
                  </div>
                  {!mediaReport.evidence?.length && <p className="text-sm text-muted-foreground">No photos</p>}
                  <Label className="mt-3 block">Inspection video (max 1)</Label>
                  {!isDone && <>
                    <p className="text-xs text-muted-foreground">MP4, WebM or MOV · up to 100 MB</p>
                    <Input type="file" accept={PROPERTY_VIDEO_ACCEPT} disabled={!!uploading || submitting}
                      className="mt-1 cursor-pointer" onChange={e => {
                        const file = e.target.files?.[0]; e.target.value = ""; if (file) void attachMedia([file], true);
                      }} />
                  </>}
                  {mediaReport.videoUrl ? <div className="space-y-2">
                    <InspectionMedia url={mediaReport.videoUrl} video onRetry={isDone ? detail.retry : () => void refreshDraftMedia(report.videoKey)} />
                    {!isDone && <Button type="button" size="sm" variant="outline" disabled={!!uploading || submitting}
                      onClick={() => setReport(r => ({ ...r, videoUrl: undefined, videoKey: undefined }))}>Remove video</Button>}
                  </div> : <p className="text-sm text-muted-foreground">No video</p>}
                  {uploading && <p role="status" className="animate-pulse text-sm text-primary">{uploading} Please keep this page open.</p>}
                  <InspectionMediaNotice unavailable={mediaReport.mediaUnavailable} onRetry={detail.retry} />
                </div>
              </div>
            )}

            {(isDone || section === 7) && !isDone && (
              <div className="space-y-3">
                <h3 className="font-medium">Review before submission</h3>
                <ul className="space-y-2 text-sm">
                  {[
                    ["Property basics", !!report.generalCondition],
                    ["Water", !!report.water?.status],
                    ["Electricity", !!report.electricity?.available],
                    ["Notes", !!report.notes?.trim()],
                  ].map(([label, ok]) => (
                    <li key={String(label)} className="flex justify-between rounded-lg bg-secondary/50 px-3 py-2">
                      <span>{label}</span>
                      <span className={ok ? "text-primary" : "text-muted-foreground"}>
                        {ok ? "Complete" : "Needs attention"}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground">{INSPECTION_DISCLAIMER}</p>
              </div>
            )}

            {isDone && inspection.report ? (
              <div className="space-y-3 border-t pt-4">
                <p className="text-sm text-muted-foreground">
                  Submitted{" "}
                  {inspection.submittedAt
                    ? formatDateTime(inspection.submittedAt)
                    : inspection.report.completedAt
                      ? formatDateTime(inspection.report.completedAt)
                      : ""}
                </p>
                <p className="text-sm whitespace-pre-wrap">{inspection.report.notes}</p>
                <p className="text-xs text-muted-foreground">{INSPECTION_DISCLAIMER}</p>
              </div>
            ) : null}
          </div>

          {!isDone ? (
            <div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-card pt-3">
              {section > 0 ? (
                <Button variant="outline" onClick={() => setSection((s) => s - 1)}>
                  Back
                </Button>
              ) : null}
              {section < sections.length - 1 ? (
                <Button disabled={!!uploading || submitting} onClick={() => setSection((s) => s + 1)}>Continue</Button>
              ) : (
                <Button disabled={!!uploading || submitting} onClick={() => setSubmitOpen(true)}>Submit inspection report</Button>
              )}
              <Button variant="ghost" disabled={!!uploading || submitting} onClick={() => setShowReport(false)}>
                Close
              </Button>
            </div>
          ) : (
            <Button variant="outline" onClick={() => setShowReport(false)}>
              Close
            </Button>
          )}
        </Card>
      ) : null}

      <Dialog open={submitOpen} onOpenChange={setSubmitOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit inspection report?</DialogTitle>
          </DialogHeader>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>The inspection will be marked as completed.</li>
            <li>The report will become available to the client.</li>
            <li>Your inspection payout will become eligible for processing according to Fanecto&apos;s payout terms.</li>
            <li>Submitted information is treated as the final report.</li>
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubmitOpen(false)}>
              Go back
            </Button>
            <Button disabled={!!uploading || submitting} onClick={handleSubmit}>{submitting ? "Submitting…" : "Submit report"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}



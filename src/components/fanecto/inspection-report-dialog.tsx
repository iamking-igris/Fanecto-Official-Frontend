import { useState } from "react";
import { InspectionMedia, InspectionMediaNotice } from "@/components/fanecto/inspection-media";
import { Loading } from "@/components/fanecto/loading";
import { InspectionPill } from "@/components/fanecto/status-pill";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime, formatPlace } from "@/lib/fanecto/format";
import { inspectionProperty } from "@/lib/fanecto/inspection-display";
import { inspectionHasReport } from "@/lib/fanecto/inspection-report";
import { useInspectionDetail } from "@/lib/fanecto/use-inspection-detail";
import { useFanecto } from "@/lib/fanecto/store";
import { INSPECTION_DISCLAIMER, type Inspection } from "@/lib/fanecto/types";

export function ViewInspectionReportButton({
  inspection,
  size = "sm",
}: {
  inspection: Inspection;
  size?: "sm" | "default";
}) {
  const [open, setOpen] = useState(false);
  if (!inspectionHasReport(inspection)) return null;
  return (
    <>
      <Button type="button" size={size} variant="outline" onClick={() => setOpen(true)}>
        View report
      </Button>
      <InspectionReportDialog
        inspectionId={inspection.id}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}

export function InspectionReportDialog({
  inspectionId,
  open,
  onOpenChange,
}: {
  inspectionId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const detail = useInspectionDetail(open ? inspectionId : undefined);
  const inspection = useFanecto((s) => s.inspections.find((row) => row.id === inspectionId));
  const cachedProperty = useFanecto((s) => s.properties.find((row) => row.id === inspection?.propertyId));
  const inspector = useFanecto((s) => s.users.find((row) => row.id === inspection?.inspectorId));
  const report = inspection?.report;
  const property = inspection ? inspectionProperty(inspection, cachedProperty) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Inspection report</DialogTitle>
        </DialogHeader>
        {detail.loading ? <Loading /> : null}
        {detail.error || detail.reportError ? (
          <div className="space-y-3">
            <p role="alert" className="text-sm text-muted-foreground">
              {detail.reportError ?? detail.error}
            </p>
            <Button variant="outline" size="sm" onClick={detail.retry}>
              Retry report
            </Button>
          </div>
        ) : null}
        {!detail.loading && !detail.error && !detail.reportError && inspection && report && property ? (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">{property.title}</p>
                <p className="text-muted-foreground">{formatPlace(property.area, property.city) || "Not set"}</p>
              </div>
              <InspectionPill status={inspection.status} />
            </div>
            <p>
              Inspected by {inspection.inspectorName ?? inspector?.displayName ?? "Inspector"}
              {inspection.scheduledAt ? ` · ${formatDateTime(inspection.scheduledAt)}` : ""}
            </p>
            {report.generalCondition || report.conditionSummary ? (
              <p>
                <span className="text-muted-foreground">Condition: </span>
                {report.generalCondition ?? report.conditionSummary}
              </p>
            ) : null}
            {report.water?.status ? <p>Water: {report.water.status}</p> : null}
            {report.electricity?.condition ? <p>Electricity: {report.electricity.condition}</p> : null}
            {report.matchesListing ? <p>Matches listing: {report.matchesListing}</p> : null}
            {report.visibleIssues?.length ? (
              <ul className="list-disc pl-5">
                {report.visibleIssues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            ) : null}
            {report.notes ? <p className="whitespace-pre-wrap">{report.notes}</p> : null}
            {report.evidence?.length ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {report.evidence.map((url) => (
                  <InspectionMedia key={url} url={url} onRetry={detail.retry} />
                ))}
              </div>
            ) : null}
            {report.videoUrl ? <InspectionMedia url={report.videoUrl} video onRetry={detail.retry} /> : null}
            <InspectionMediaNotice unavailable={report.mediaUnavailable} onRetry={detail.retry} />
            <p className="rounded-xl border bg-secondary/40 px-3 py-2 text-xs text-muted-foreground">
              {report.disclaimer || INSPECTION_DISCLAIMER}
            </p>
          </div>
        ) : null}
        {!detail.loading && !detail.error && !detail.reportError && (!inspection || !report) ? (
          <p className="text-sm text-muted-foreground">Report not available.</p>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

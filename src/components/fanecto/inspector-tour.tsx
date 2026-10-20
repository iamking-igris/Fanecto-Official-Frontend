import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useFanecto } from "@/lib/fanecto/store";

const STEPS = [
  { title: "Dashboard overview", body: "Track inquiries, quotes, access approval and reports from this home screen." },
  { title: "Inspections", body: "Open Inspections to accept work, schedule visits and submit reports." },
  { title: "Messages", body: "Negotiate timing and fees in chat, then send a formal payment request." },
  { title: "Availability", body: "Set working hours and service areas before you open for new requests." },
  { title: "Earnings", body: "Eligible earnings appear after you submit a report — 80% inspector / 20% Fanecto." },
  { title: "Profile & settings", body: "Complete your profile, optional fee range and identity verification under Profile and Settings." },
];

export function InspectorTour({ open, onClose }: { open: boolean; onClose: () => void }) {
  const markTourCompleted = useFanecto((s) => s.markTourCompleted);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (open) setStep(0);
  }, [open]);

  if (!open) return null;
  const s = STEPS[step];

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-charcoal/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Product tour"
    >
      <div className="w-full max-w-md rounded-2xl bg-card p-5 shadow-[var(--shadow-lift)]">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Step {step + 1} of {STEPS.length}
        </p>
        <h2 className="mt-2 font-display text-xl font-medium">{s.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={step === 0}
            onClick={() => setStep((n) => Math.max(0, n - 1))}
          >
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button size="sm" onClick={() => setStep((n) => n + 1)}>
              Next
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => {
                markTourCompleted();
                onClose();
              }}
            >
              Finish tour
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              markTourCompleted();
              onClose();
            }}
          >
            Skip tour
          </Button>
        </div>
      </div>
    </div>
  );
}

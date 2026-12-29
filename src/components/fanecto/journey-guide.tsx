import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft, ArrowRight, BookOpen, Building2, CheckCircle2, ClipboardCheck,
  FileText, Handshake, Home, Loader2, LogOut, MessageCircle, Search, TrendingUp,
  Users, Wallet, type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { advanceJourneyGuide, fetchJourneyGuide } from "@/api/services/auth";
import { useSessionReady } from "@/lib/auth/provider";
import { ROLE_HOME } from "@/lib/fanecto/constants";
import {
  guideForRole, isMatchingGuideStatus, resumeGuideIndex, GUIDE_VERSION,
  type GuideIcon, type JourneyGuide, type JourneyGuideStatus,
} from "@/lib/fanecto/journey-guide";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { User } from "@/lib/fanecto/types";

const ICONS: Record<GuideIcon, LucideIcon> = {
  home: Home, search: Search, message: MessageCircle, inspection: ClipboardCheck,
  check: CheckCircle2, payment: Wallet, users: Users, handshake: Handshake,
  document: FileText, growth: TrendingUp, building: Building2,
};

function GuideBrand() {
  return (
    <div className="flex items-center gap-2.5">
      <img src="/brand/icon.jpg" alt="" className="size-10 rounded-xl object-cover" />
      <span className="text-sm font-extrabold tracking-[0.16em]">FANECTO</span>
    </div>
  );
}

function GuidePanel({
  guide, initialIndex, mandatory, onAdvance, onSignOut,
}: {
  guide: JourneyGuide;
  initialIndex: number;
  mandatory: boolean;
  onAdvance: (step: number, final: boolean) => Promise<void>;
  onSignOut?: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const saving = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const step = guide.steps[index];
  const total = guide.steps.length;
  const final = index === total - 1;
  const Icon = ICONS[step.icon];

  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [index]);

  async function forward() {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError(false);
    try {
      await onAdvance(index + 1, final);
      if (!final) setIndex(index + 1);
    } catch {
      setError(true);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="w-full overflow-hidden rounded-3xl border bg-card shadow-[var(--shadow-lift)]">
      <header className="flex items-center justify-between gap-3 border-b px-5 py-4 sm:px-8">
        <GuideBrand />
        {onSignOut && <Button variant="ghost" size="sm" disabled={busy} onClick={onSignOut}><LogOut className="size-4" /> Sign out</Button>}
        {!mandatory && <span className="pr-6 text-sm text-muted-foreground">Help guide</span>}
      </header>
      <div className="px-5 pt-5 sm:px-8 sm:pt-7">
        {mandatory && index === 0 && <p className="mb-3 text-sm text-muted-foreground">Welcome to Fanecto. Complete this one-time guide before opening your dashboard.</p>}
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold">{guide.heading}</span>
          <span className="tabular-nums text-muted-foreground">Step {index + 1} of {total}</span>
        </div>
        <div className="mt-3 flex gap-1.5" role="progressbar" aria-label="Current guide step" aria-valuenow={index + 1} aria-valuemin={0} aria-valuemax={total}>
          {guide.steps.map((item, i) => (
            <div key={item.title} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= index ? "bg-primary" : "bg-secondary"}`} />
          ))}
        </div>
      </div>
      <div className="grid items-center gap-6 px-5 py-6 sm:px-8 sm:py-9 md:grid-cols-[0.95fr_1.05fr] md:gap-10">
        <div key={step.title} aria-hidden="true" className="relative overflow-hidden rounded-2xl border border-primary/10 bg-accent p-5 sm:p-7">
          <div className="absolute -right-12 -top-12 size-44 rounded-full border-[25px] border-primary/5" />
          <div className="absolute -bottom-12 -left-12 size-40 rounded-full border-[20px] border-primary/5" />
          <div className="relative mx-auto flex max-w-64 flex-col items-center gap-3 sm:gap-5">
            <div className="flex size-20 items-center justify-center rounded-[1.6rem] bg-primary text-primary-foreground shadow-[var(--shadow-lift)] sm:size-28">
              <Icon className="size-10 sm:size-14" strokeWidth={1.6} />
            </div>
            <div className="w-full space-y-2">
              {step.flow.map((label, i) => (
                <div key={label} className="flex items-center gap-2.5 rounded-xl border border-primary/10 bg-card px-3.5 py-2.5 text-xs font-semibold shadow-[var(--shadow-border)] sm:text-sm">
                  {i === 0 ? <Icon className="size-4 shrink-0 text-primary" /> : <ArrowRight className="size-4 shrink-0 text-primary" />}
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="min-w-0">
          {step.optional && <p className="mb-2 text-xs font-semibold text-primary">Optional activity</p>}
          <h1 tabIndex={-1} ref={heading} className="font-display text-3xl font-medium leading-tight tracking-tight outline-none sm:text-4xl">
            {step.title}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">{step.body}</p>
          {mandatory && final && (
            <p className="mt-5 rounded-xl border bg-background p-3 text-sm leading-relaxed">
              Acknowledging the guide only confirms you understand how Fanecto works. You are not committing to a rental, payment, inspection, agreement or roommate connection.
            </p>
          )}
          {error && <p role="alert" className="mt-4 text-sm font-medium text-destructive">We couldn't save your progress. Check your connection and try again.</p>}
        </div>
      </div>
      <footer className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="text-xs leading-relaxed text-muted-foreground">
          {mandatory ? "Your progress is saved to your account." : guide.description}
        </p>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="outline" disabled={index === 0 || busy} onClick={() => { setIndex(index - 1); setError(false); }}>
            <ArrowLeft className="size-4" /> Back
          </Button>
          <Button className="min-h-11 whitespace-normal" disabled={busy} onClick={() => void forward()}>
            {busy ? <><Loader2 className="size-4 animate-spin" /> Saving…</> : final ? (mandatory ? "I Understand — Start Exploring" : "Finish guide") : <>Continue <ArrowRight className="size-4" /></>}
          </Button>
        </div>
      </footer>
    </section>
  );
}

function GuideShell({ children }: { children: ReactNode }) {
  return <main className="flex min-h-dvh items-center justify-center px-3 py-5 sm:px-6 sm:py-12"><div className="w-full max-w-4xl">{children}</div></main>;
}

function GuideLoading() {
  return <GuideShell><div className="flex items-center justify-center gap-3 py-16 text-sm text-muted-foreground" role="status"><Loader2 className="size-5 animate-spin text-primary" /> Preparing your Fanecto guide…</div></GuideShell>;
}

function GuideCheck({ user, guide, children }: { user: User; guide: JourneyGuide; children: ReactNode }) {
  const navigate = useNavigate();
  const signOut = useFanecto((s) => s.signOut);
  const [status, setStatus] = useState<JourneyGuideStatus | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    request.current = controller;
    setFailed(false);
    void fetchJourneyGuide(controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (!isMatchingGuideStatus(result, user.role, guide)) throw new Error("Guide version mismatch");
      setStatus(result);
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [user.id, user.role, guide, retry]);

  function leave() {
    request.current?.abort();
    signOut();
    void navigate({ to: "/login" });
  }

  async function advance(step: number, final: boolean) {
    const result = await advanceJourneyGuide(GUIDE_VERSION, step, final, request.current?.signal);
    if (!isMatchingGuideStatus(result, user.role, guide) || result.completed_steps < step || (final && !result.completed)) {
      throw new Error("Guide progress not confirmed");
    }
    if (request.current?.signal.aborted || useFanecto.getState().sessionUserId !== user.id) return;
    // Do not unlock when another tab has completed the guide until this view's
    // final acknowledgement, but allow idempotent Back/Continue and saved retries.
    if (final) {
      setStatus(result);
      void navigate({ to: ROLE_HOME[user.role], replace: true });
    }
  }

  if (status?.completed) return children;
  if (failed) return (
    <GuideShell>
      <section className="rounded-3xl border bg-card p-6 sm:p-10">
        <GuideBrand />
        <h1 className="mt-6 font-display text-3xl font-medium">We couldn’t load your guide</h1>
        <p role="alert" className="mt-3 text-sm text-muted-foreground">We need to check your account’s onboarding progress before opening your workspace. Please reconnect and try again.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button onClick={() => { setFailed(false); setRetry((i) => i + 1); }}>Try again</Button>
          <Button variant="outline" onClick={leave}>Sign out</Button>
        </div>
      </section>
    </GuideShell>
  );
  if (!status) return <GuideLoading />;
  return <GuideShell><GuidePanel guide={guide} initialIndex={resumeGuideIndex(status)} mandatory onAdvance={advance} onSignOut={leave} /></GuideShell>;
}

/** Wrap the routed application before it mounts any authenticated dashboard.
 * Guests and exempt roles retain the normal route/role gates. */
export function JourneyGuideGate({ children }: { children: ReactNode }) {
  const ready = useSessionReady();
  const user = useCurrentFanectoUser();
  const guide = guideForRole(user?.role);
  if (!user || !guide) return children;
  if (!ready) return <GuideLoading />;
  return <GuideCheck key={`${user.id}:${user.role}`} user={user} guide={guide}>{children}</GuideCheck>;
}

/** A voluntary reference; reopening it doesn't change saved progress. */
export function JourneyGuideReference({ role }: { role?: string }) {
  const guide = guideForRole(role);
  const [open, setOpen] = useState(false);
  if (!guide) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/15 bg-accent/50 p-5">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-primary p-3 text-primary-foreground"><BookOpen className="size-5" /></span>
        <div><h2 className="font-semibold">{guide.heading}</h2><p className="mt-1 text-sm text-muted-foreground">Review the steps whenever you need a reminder.</p></div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button variant="outline">Open guide <ArrowRight className="size-4" /></Button></DialogTrigger>
        <DialogContent aria-describedby={undefined} className="max-h-[94dvh] max-w-4xl overflow-y-auto p-0">
          <DialogTitle className="sr-only">{guide.heading}</DialogTitle>
          <GuidePanel mandatory={false} guide={guide} initialIndex={0} onAdvance={async (_step, final) => { if (final) setOpen(false); }} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

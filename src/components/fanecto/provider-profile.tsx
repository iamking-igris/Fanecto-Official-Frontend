import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Star } from "lucide-react";
import { toast } from "sonner";
import { fetchProfile, submitFeedback, type ProviderProfile } from "@/api/services/profiles";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { ROLE_LABEL } from "@/lib/fanecto/constants";
import { formatDate } from "@/lib/fanecto/format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Loading } from "./loading";
import { PersonAvatar } from "./person-avatar";
import { Stars } from "./stars";
import { FanectoVerifiedBadge, IdentityVerifiedBadge } from "./badges";
import { ProposeAgreementButton } from "./propose-agreement-dialog";
import { ReportDisputeButton } from "./report-dispute";

export function useProvider(id?: string) {
  const viewer = useCurrentFanectoUser()?.id;
  const [version, refresh] = useState(0);
  const [state, set] = useState<{ key: string; data?: ProviderProfile; error?: boolean }>();
  const key = viewer + ":" + id;
  useEffect(() => {
    if (!id || !viewer) return;
    let active = true;
    set((previous) => (previous?.key === key && previous.data ? previous : undefined));
    void fetchProfile(id)
      .then((data) => {
        if (active) set({ key, data });
      })
      .catch(() => {
        if (active) set({ key, error: true });
      });
    const update = () => refresh(n => n + 1);
    window.addEventListener("fanecto:payment-update", update);
    window.addEventListener("focus", update);
    return () => {
      active = false;
      window.removeEventListener("fanecto:payment-update", update);
      window.removeEventListener("focus", update);
    };
  }, [id, viewer, key, version]);
  return { ...(state?.key === key ? state : {}), retry: () => refresh((n) => n + 1) };
}

export function ProviderLink({ id, from }: { id: string; from: string }) {
  const { data: p, error, retry } = useProvider(id);
  if (error)
    return (
      <Button variant="outline" onClick={retry}>
        Retry profile
      </Button>
    );
  if (!p)
    return (
      <div className="h-20 overflow-hidden">
        <Loading />
      </div>
    );
  return (
    <Link
      to="/people/$id"
      params={{ id }}
      search={{ from }}
      className="mt-3 flex items-center gap-3 rounded-2xl border bg-card p-4 hover:border-primary/50"
    >
      <PersonAvatar name={p.display_name} src={p.avatar_url ?? undefined} />
      <div className="min-w-0 flex-1">
        <p className="flex min-w-0 items-center gap-1.5 font-semibold"><span className="truncate">{p.display_name}</span><FanectoVerifiedBadge user={{ role: p.role, fanectoVerified: p.fanecto_verified }} compact passive /></p>
        <p className="text-xs text-muted-foreground">
          {ROLE_LABEL[p.role]} · {p.completed} completed {p.role === "inspector" ? (p.completed === 1 ? "inspection" : "inspections") : (p.completed === 1 ? "rental" : "rentals")}
        </p>
        {p.rating != null && <Stars value={p.rating} count={p.review_count} />}
      </div>
      <span className="text-xs font-semibold text-primary">View profile</span>
      <ChevronRight className="size-4" />
    </Link>
  );
}

function Feedback({ p, reload }: { p: ProviderProfile; reload: () => void }) {
  const [rating, setRating] = useState(0);
  const [index, choose] = useState(0);
  const [comment, write] = useState("");
  const [busy, setBusy] = useState(false);
  const job = p.reviewable[index];
  if (!job) return null;
  return (
    <Card className="space-y-3 p-5">
      <h2 className="font-semibold">Review your {p.role}</h2>
      {p.reviewable.length > 1 && (
        <select
          aria-label={p.role === "landlord" ? "Completed rental" : "Completed job"}
          className="w-full rounded-lg border bg-card p-2"
          value={index}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {p.reviewable.map((item, i) => (
            <option key={item.id} value={i}>
              {formatDate(item.date)} · {p.role === "landlord" ? "Rental" : "Job"} {i + 1}
            </option>
          ))}
        </select>
      )}
      <p className="text-sm text-muted-foreground">
        {formatDate(job.date)} · Your review will be visible on this profile.
      </p>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            aria-label={n + " stars"}
            aria-pressed={rating === n}
            className="grid size-11 place-items-center"
            onClick={() => setRating(n)}
          >
            <Star className={n <= rating ? "fill-primary text-primary" : "text-muted-foreground"} />
          </button>
        ))}
      </div>
      <Textarea
        maxLength={1000}
        aria-label="Review"
        placeholder="How was your experience? (optional)"
        value={comment}
        onChange={(e) => write(e.target.value)}
      />
      <Button
        disabled={!rating || busy}
        onClick={async () => {
          setBusy(true);
          try {
            await submitFeedback(p.id, job.id, rating, comment);
            if (p.role === "inspector") void useFanecto.getState().loadInspections({ force: true });
            toast.success("Review submitted");
            reload();
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Could not submit your review.");
            setBusy(false);
          }
        }}
      >
        {busy ? "Sending…" : "Submit review"}
      </Button>
    </Card>
  );
}

export function ProfileRating({ p }: { p: ProviderProfile }) {
  return p.rating != null ? (
    <Stars value={p.rating} count={p.review_count} />
  ) : (
    <p className="text-sm text-muted-foreground">No ratings yet</p>
  );
}

export function ProfileRecord({ p, reload }: { p: ProviderProfile; reload: () => void }) {
  const [allJobs, setJobs] = useState(false);
  const [allReviews, setReviews] = useState(false);
  const kind = p.role === "inspector" ? "Inspection" : "Rental";
  const jobs = p.work.filter((job) => p.include_test_history || !job.test);
  const reviews = p.reviews.filter((review) => p.include_test_history || !review.test);
  const jobRows = (jobs: typeof p.work, expanded: boolean) =>
    jobs.slice(0, expanded ? undefined : 4).map((item, i) => (
      <div key={i} className="flex justify-between gap-2 border-t pt-3 text-sm">
        <span>{kind} completed</span>
        <span className="text-muted-foreground">{formatDate(item.date)}</span>
      </div>
    ));
  const reviewRows = (reviews: typeof p.reviews, expanded: boolean) =>
    reviews.slice(0, expanded ? undefined : 4).map((r, i) => (
      <div key={i} className="space-y-2 border-t pt-3">
        <div className="flex flex-wrap justify-between gap-2">
          <Stars value={r.rating} />
          <span className="text-xs text-muted-foreground">{formatDate(r.date)}</span>
        </div>
        {r.comment && <p className="whitespace-pre-wrap text-sm">{r.comment}</p>}
        <ReportDisputeButton
          label="Report"
          variant="ghost"
          context={{
            type: "report",
            category: "other",
            againstUserId: p.id,
            reviewId: "id" in r && typeof (r as { id?: string }).id === "string" ? (r as { id?: string }).id : undefined,
            subject: "Reported review",
          }}
        />
      </div>
    ));
  return (
    <>
      {p.reviewable.length > 0 && (
        <Feedback key={p.reviewable.map((j) => j.id).join()} p={p} reload={reload} />
      )}
      <Card className="space-y-3 p-5">
        <h2 className="flex items-center justify-between font-semibold">
          {p.role === "landlord" ? "Successful rentals" : "Successful jobs"}
          <span className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">{p.completed}</span>
        </h2>
        {!jobs.length && (
          <p className="text-sm text-muted-foreground">No completed {kind.toLowerCase()}s yet.</p>
        )}
        {jobRows(jobs, allJobs)}
        {jobs.length > 4 && (
          <Button variant="ghost" onClick={() => setJobs(!allJobs)}>{allJobs ? "Show less" : p.role === "landlord" ? "Show all rentals" : "Show all jobs"}</Button>
        )}
      </Card>
      <Card className="space-y-4 p-5">
        <h2 className="flex flex-wrap items-center justify-between gap-2 font-semibold">
          Reviews {p.rating != null && <Stars value={p.rating} count={p.review_count} />}
        </h2>
        {!reviews.length && <p className="text-sm text-muted-foreground">No reviews yet</p>}
        {reviewRows(reviews, allReviews)}
        {reviews.length > 4 && (
          <Button variant="ghost" onClick={() => setReviews(!allReviews)}>{allReviews ? "Show less" : "Show all reviews"}</Button>
        )}
      </Card>
    </>
  );
}

export function ProviderDetails({ p, reload }: { p: ProviderProfile; reload: () => void }) {
  const viewer = useCurrentFanectoUser();
  const fields = [
    ["First name", p.first_name],
    ["Last name", p.last_name],
    ["Account type", ROLE_LABEL[p.role]],
    ["Location", [p.area, p.city].filter(Boolean).join(", ")],
    ["About", p.bio],
    ...(p.role === "inspector" || p.role === "agent" ? [
      ["Service areas", p.service_areas?.join(", ") || null],
    ] : []),
    ...(p.role === "inspector" ? [
      ["Availability", p.availability_status === "open" ? "Open for requests" : p.availability_status === "paused" ? "Paused" : "Not set"],
    ] : []),
  ];
  return (
    <>
      <Card className="flex items-center gap-4 bg-gradient-to-br from-primary/10 to-card p-5">
        <PersonAvatar name={p.display_name} src={p.avatar_url ?? undefined} large />
        <div className="min-w-0 space-y-2">
          <h1 className="flex min-w-0 items-center gap-1.5 font-display text-2xl"><span className="min-w-0 break-words">{p.display_name}</span><FanectoVerifiedBadge user={{ role: p.role, fanectoVerified: p.fanecto_verified }} /></h1>
          <div className="flex flex-wrap gap-2">
            {p.identity_verified ? (
              <IdentityVerifiedBadge compact />
            ) : (
              <span className="rounded-full bg-secondary px-2 py-1 text-xs">Unverified</span>
            )}
          </div>
          <ProfileRating p={p} />
          <p className="text-xs text-muted-foreground">Member since {formatDate(p.created_at)}</p>
        </div>
      </Card>
      <dl className="divide-y rounded-2xl border bg-card px-5">
        {fields.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-3 text-sm">
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd className="whitespace-pre-wrap text-right">{value || "Not provided"}</dd>
          </div>
        ))}
      </dl>
      {viewer?.role === "landlord" && p.role === "agent" ? (
        <ProposeAgreementButton agentId={p.id} label="Propose Agreement" variant="default" />
      ) : null}
      {viewer && viewer.id !== p.id ? (
        <ReportDisputeButton
          context={{
            type: "report",
            category: "behaviour",
            againstUserId: p.id,
            subject: `Report ${p.display_name}`,
          }}
        />
      ) : null}
      <ProfileRecord p={p} reload={reload} />
    </>
  );
}



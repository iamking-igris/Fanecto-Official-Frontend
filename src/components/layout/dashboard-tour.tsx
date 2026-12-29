import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROLE_HOME, ROLE_LABEL } from "@/lib/fanecto/constants";
import { shouldStartDashboardTour } from "@/lib/fanecto/journey-guide";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { User } from "@/lib/fanecto/types";

const details: Record<string, string> = {
  "Find home":
    "Search near campus and compare rent, photos and property details.",
  Saved: "Return to homes you bookmarked and compare your shortlist.",
  Roommates: "Explore student profiles and manage roommate requests.",
  Inspections: "Track inspection requests, appointments and reports.",
  Messages: "Keep conversations about homes and inspections together.",
  Payments: "Review payment records and their status.",
  Properties: "Add properties and manage unit availability.",
  Agents: "Review agents who work with your properties.",
  Agreements: "Keep track of property agreements and their status.",
  Listings: "Manage the properties you’re authorised to list.",
  Leads: "Follow up with people interested in your listings.",
  Availability: "Set the times you’re available for inspections.",
  Jobs: "Review inspection requests, prepare quotes and submit reports after visits.",
  Pay: "Review your inspection earnings.",
  Payouts: "Check payout details and settlement status.",
  Verification: "Review identity verification status.",
  Users: "Look up accounts and review their status.",
  Reports: "Review reports submitted by users.",
  Audit: "Trace administrative actions in the audit log.",
  Reviews: "Review feedback from the community.",
  Suspensions: "Check restricted accounts and suspension decisions.",
};
const replay = "fanecto:replay-tour";
let pendingReplay: string | undefined;
const seen = new Set<string>();

export function ReplayTour({ onStart }: { onStart?: () => void }) {
  const user = useCurrentFanectoUser();
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <Button
      variant="ghost"
      className="justify-start gap-3"
      onClick={async () => {
        onStart?.();
        pendingReplay = user.id;
        await navigate({ to: ROLE_HOME[user.role] as never });
        window.dispatchEvent(new Event(replay));
      }}
    >
      <Compass className="size-4" />
      Replay dashboard tour
    </Button>
  );
}

export function DashboardTour({
  user,
  items,
}: {
  user: User;
  items: { to: string; label: string }[];
}) {
  const key = "fanecto:tour:1:" + user.id + ":" + user.role;
  const [index, setIndex] = useState(-1);
  const [rect, setRect] = useState<DOMRect>();
  const [more, setMore] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const steps = items.flatMap(({ to, label }, i) => {
    if (!i)
      return [
        {
          to,
          title: ROLE_LABEL[user.role] + " dashboard",
          body: "Start here for an overview of your activity. Let’s walk through your workspace.",
        },
      ];
    if (!details[label]) return [];
    const body =
      user.role === "admin" && label === "Properties"
        ? "Review listings and their publication status."
        : details[label];
    return [{ to, title: label, body }];
  });
  steps.push({
    to: "account",
    title: "Your account",
    body: "Open your profile, manage contact details, replay this tour or sign out here.",
  });
  const step = steps[index];
  const destination = step?.to;
  useEffect(() => {
    const start = () => {
      pendingReplay = undefined;
      setIndex(0);
    };
    window.addEventListener(replay, start);
    let done = seen.has(key);
    try {
      done ||= !!localStorage.getItem(key);
    } catch {
      /* storage disabled */
    }
    if (
      done &&
      user.role === "inspector" &&
      !useFanecto.getState().currentUser()?.tourCompleted
    )
      useFanecto.getState().markTourCompleted();
    const replayRequested =
      pendingReplay === user.id || new URLSearchParams(location.search).get("tour") === "1";
    if (shouldStartDashboardTour(user.role, done, replayRequested)) start();
    return () => window.removeEventListener(replay, start);
  }, [key, user.id, user.role]);
  useEffect(() => {
    const el = dialog.current;
    if (!el || !destination) return;
    el.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const measure = () => {
      const target = Array.from(
        document.querySelectorAll<HTMLElement>("[data-tour]"),
      ).find((n) => n.dataset.tour === destination && n.offsetWidth);
      const node =
        target ?? document.querySelector<HTMLElement>('[data-tour="more"]');
      setMore(!target);
      if (node?.closest("aside"))
        node.scrollIntoView({ block: "nearest", behavior: "instant" });
      setRect(node?.getBoundingClientRect());
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      document.body.style.overflow = oldOverflow;
      el.close();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [destination]);
  function finish() {
    seen.add(key);
    try {
      localStorage.setItem(key, "1");
    } catch {
      /* remember for this tab */
    }
    useFanecto.getState().markTourCompleted();
    setIndex(-1);
  }
  if (!step) return null;
  const desktop = rect && rect.width > 130;
  return (
    <dialog
      ref={dialog}
      aria-labelledby="tour-title"
      onCancel={finish}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent text-foreground backdrop:bg-transparent"
    >
      {rect && (
        <div
          className="fixed rounded-xl ring-2 ring-primary"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: "0 0 0 200vmax rgb(7 18 25 / 65%)",
          }}
        />
      )}
      <section
        className="fixed left-3 right-3 mx-auto max-h-[calc(100dvh-6rem)] max-w-sm overflow-auto rounded-2xl bg-card p-5 shadow-xl"
        style={
          desktop
            ? {
                left: rect.right + 16,
                right: "auto",
                top: Math.max(12, Math.min(rect.top, window.innerHeight - 300)),
              }
            : step.to === "account"
              ? { top: 76 }
              : { bottom: 84 }
        }
      >
        <div aria-live="polite">
          <p className="text-xs font-semibold text-primary">
            Step {index + 1} of {steps.length}
          </p>
          <h2 id="tour-title" className="mt-2 text-xl font-semibold">
            {more ? "More → " : ""}
            {step.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {step.body}
          </p>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="mr-auto"
            onClick={finish}
          >
            Skip
          </Button>
          {index > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIndex(index - 1)}
            >
              Back
            </Button>
          )}
          <Button
            size="sm"
            onClick={
              index === steps.length - 1 ? finish : () => setIndex(index + 1)
            }
          >
            {index === steps.length - 1 ? "Finish" : "Next"}
          </Button>
        </div>
      </section>
    </dialog>
  );
}

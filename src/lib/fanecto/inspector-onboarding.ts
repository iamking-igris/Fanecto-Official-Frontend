
import type { User } from "./types";
import { resolveAvailability, hasUsableSchedule } from "./inspector-availability.ts";

export type OnboardingStepId =
  | "identity"
  | "profile"
  | "fee_range"
  | "availability"
  | "payout"
  | "tour";

export type StepStatus =
  | "not_started"
  | "in_progress"
  | "submitted"
  | "approved"
  | "complete"
  | "optional"
  | "action_required";

export function isProfileComplete(user: User): boolean {
  const bio = (user.bio ?? "").trim();
  return Boolean(user.firstName?.trim() && user.lastName?.trim() && bio.length >= 20);
}

export function hasFeeRange(user: User): boolean {
  return (
    typeof user.feeRangeMin === "number" &&
    typeof user.feeRangeMax === "number" &&
    user.feeRangeMin > 0 &&
    user.feeRangeMax >= user.feeRangeMin
  );
}

export function validateFeeRange(
  minStr: string,
  maxStr: string,
): { ok: true; min?: number; max?: number } | { ok: false; error: string } {
  const minEmpty = !minStr.trim();
  const maxEmpty = !maxStr.trim();
  if (minEmpty && maxEmpty) return { ok: true };
  if (minEmpty || maxEmpty) {
    return { ok: false, error: "Enter both minimum and maximum, or leave both blank." };
  }
  const min = Number(minStr.replace(/,/g, ""));
  const max = Number(maxStr.replace(/,/g, ""));
  if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isInteger(min) || !Number.isInteger(max)) {
    return { ok: false, error: "Fees must be whole naira amounts." };
  }
  if (min <= 0 || max <= 0) return { ok: false, error: "Fees must be greater than zero." };
  if (max < min) return { ok: false, error: "Maximum must be greater than or equal to minimum." };
  return { ok: true, min, max };
}

export function formatFeeRange(user: User): string | null {
  if (!hasFeeRange(user)) return null;
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);
  return `${fmt(user.feeRangeMin!)}–${fmt(user.feeRangeMax!)}`;
}

export function identityStatus(user: User): StepStatus {
  if (user.verificationStatus === "verified") return "approved";
  if (user.verificationStatus === "rejected") return "action_required";
  if (user.verificationStatus === "pending" || user.identitySubmittedAt) return "submitted";
  return "not_started";
}

export function availabilityConfigured(user: User): boolean {
  const cfg = resolveAvailability(user);
  return hasUsableSchedule(cfg.week) && cfg.serviceAreas.length > 0;
}

export function availabilityOpen(user: User): boolean {
  const cfg = resolveAvailability(user);
  return cfg.status === "open" && hasUsableSchedule(cfg.week) && cfg.serviceAreas.length > 0;
}

export function demoPasswordFingerprint(password: string): string {
  let h = 0;
  for (let i = 0; i < password.length; i++) h = (h * 31 + password.charCodeAt(i)) | 0;
  return `demo:${password.length}:${h}`;
}

/** Legacy helper used by dashboard — maps to derived steps. */
export function hasPayoutAccount(
  user: User,
  payoutAccounts: { userId: string; status: string }[],
): boolean {
  return payoutAccounts.some(
    (a) =>
      a.userId === user.id &&
      (a.status === "verified" || a.status === "ready_for_review" || a.status === "awaiting_confirmation"),
  );
}

export function deriveOnboardingSteps(
  user: User,
  payoutAccounts: { userId: string; status: string }[] = [],
): {
  id: OnboardingStepId;
  label: string;
  status: StepStatus;
  required: boolean;
  href: string;
}[] {
  const idStatus = identityStatus(user);
  const profileDone = isProfileComplete(user);
  const feeDone = hasFeeRange(user);
  const availDone = availabilityConfigured(user);
  const payoutDone = hasPayoutAccount(user, payoutAccounts);
  const tourDone = Boolean(user.tourCompleted);

  return [
    {
      id: "identity",
      label: "Verify your identity",
      status: idStatus,
      required: true,
      href: "/settings/verification",
    },
    {
      id: "profile",
      label: "Complete your inspector profile",
      status: profileDone ? "complete" : "not_started",
      required: true,
      href: "/inspector/profile",
    },
    {
      id: "fee_range",
      label: "Optional public fee range",
      status: feeDone ? "complete" : "optional",
      required: false,
      href: "/inspector/profile#pricing",
    },
    {
      id: "availability",
      label: "Working hours & service areas",
      status: availDone ? "complete" : "not_started",
      required: true,
      href: "/inspector/availability",
    },
    {
      id: "payout",
      label: "Bank account for payouts",
      status: payoutDone ? "complete" : "not_started",
      required: true,
      href: "/inspector/payouts",
    },
    {
      id: "tour",
      label: "Explore your dashboard",
      status: tourDone ? "complete" : "optional",
      required: false,
      href: "/inspector/dashboard",
    },
  ];
}

export function requiredOnboardingComplete(
  user: User,
  payoutAccounts: { userId: string; status: string }[] = [],
): boolean {
  const id = identityStatus(user);
  return (
    (id === "submitted" || id === "approved") &&
    isProfileComplete(user) &&
    availabilityConfigured(user) &&
    hasPayoutAccount(user, payoutAccounts)
  );
}

export function getInspectorOnboarding(
  user: User,
  payoutAccounts: { userId: string; status: string }[] = [],
  _includePayout = true,
) {
  const steps = deriveOnboardingSteps(user, payoutAccounts);
  const required = steps.filter((s) => s.required);
  const done = required.filter(
    (s) => s.status === "complete" || s.status === "submitted" || s.status === "approved",
  );
  const complete = requiredOnboardingComplete(user, payoutAccounts);
  return {
    steps,
    complete,
    progress: required.length ? Math.round((done.length / required.length) * 100) : 100,
    showCard: !user.onboardingCardDismissed && !user.onboardingGuideDismissed && !complete,
  };
}


import { compareText } from './safe-order.ts';
/**
 * Derived inspector stats for discovery + profile.
 * Seed fields (completedInspections, rating, reviewCount) are treated as seedBaseline history.
 */
import type { Inspection, Review, User } from "./types";

export type InspectorStats = {
  completedCount: number;
  reviewCount: number;
  averageRating: number | null;
  serviceAreas: string[];
  nextAvailableAt: string | null;
  hasReviews: boolean;
  seedBaseline: { completed: number; rating?: number; reviews: number };
  isNew: boolean;
};

const REPORT_DONE = new Set([
  "report_ready",
  "completed",
  "settlement_pending",
  "settled",
]);

export function selectInspectorStats(
  inspector: User,
  inspections: Inspection[],
  reviews: Review[],
): InspectorStats {
  const derivedCompleted = inspections.filter(
    (i) =>
      i.inspectorId === inspector.id &&
      REPORT_DONE.has(i.status) &&
      !["cancelled", "declined", "access_declined", "no_show"].includes(i.status),
  ).length;

  const seedCompleted = inspector.completedInspections ?? 0;
  const completedCount = derivedCompleted + seedCompleted;

  const reviewRows = reviews.filter(
    (r) => r.targetUserId === inspector.id && r.status === "visible",
  );
  // Also count clientRating on completed inspections without a Review row
  const ratingFromInspections = inspections.filter(
    (i) =>
      i.inspectorId === inspector.id &&
      i.ratingSubmitted &&
      typeof i.clientRating === "number" &&
      !reviewRows.some((r) => r.interactionId === i.id),
  );

  const allRatings = [
    ...reviewRows.map((r) => r.rating),
    ...ratingFromInspections.map((i) => i.clientRating as number),
  ];
  const seedReviews = inspector.reviewCount ?? 0;
  const reviewCount = allRatings.length + (allRatings.length === 0 ? seedReviews : 0);

  let averageRating: number | null = null;
  if (allRatings.length > 0) {
    averageRating =
      Math.round((allRatings.reduce((a, b) => a + b, 0) / allRatings.length) * 10) / 10;
  } else if (seedReviews > 0 && typeof inspector.rating === "number") {
    averageRating = inspector.rating;
  }

  return {
    completedCount,
    reviewCount,
    averageRating,
    serviceAreas: inspector.serviceAreas ?? [],
    nextAvailableAt: null, // availability calendar is UI-local; no store hours yet
    hasReviews: reviewCount > 0,
    seedBaseline: {
      completed: seedCompleted,
      rating: inspector.rating,
      reviews: seedReviews,
    },
    isNew: completedCount === 0 && reviewCount === 0,
  };
}

/** Bayesian-smoothed rating; unreviewed inspectors get neutral prior (not a penalty). */
export function smoothedRating(avg: number | null, n: number, prior = 4.0, priorWeight = 5): number {
  if (n <= 0 || avg == null) return prior;
  return (avg * n + prior * priorWeight) / (n + priorWeight);
}

export type SortMode = "recommended" | "highest_rated" | "most_experienced" | "soonest";

export function sortInspectors(
  inspectors: User[],
  mode: SortMode,
  stats: Map<string, InspectorStats>,
  propertyArea?: string,
  propertyCity?: string,
): User[] {
  const list = [...inspectors];

  const areaMatch = (u: User) => {
    const areas = (u.serviceAreas ?? []).map((a) => a.toLowerCase());
    const area = (propertyArea ?? "").toLowerCase();
    const city = (propertyCity ?? "").toLowerCase();
    if (area && areas.some((a) => a.includes(area) || area.includes(a))) return 1;
    if (city && areas.some((a) => a.includes(city) || city.includes(a))) return 1;
    return 0;
  };

  if (mode === "highest_rated") {
    return list.sort((a, b) => {
      const sa = stats.get(a.id)!;
      const sb = stats.get(b.id)!;
      const ra = smoothedRating(sa.averageRating, sa.reviewCount);
      const rb = smoothedRating(sb.averageRating, sb.reviewCount);
      if (!sa.hasReviews && sb.hasReviews) return 1;
      if (sa.hasReviews && !sb.hasReviews) return -1;
      if (rb !== ra) return rb - ra;
      return sb.reviewCount - sa.reviewCount;
    });
  }

  if (mode === "most_experienced") {
    return list.sort((a, b) => stats.get(b.id)!.completedCount - stats.get(a.id)!.completedCount);
  }

  if (mode === "soonest") {
    // No real availability timestamps — stable by name, unknown last
    return list.sort((a, b) => compareText(a.displayName, b.displayName));
  }

  // recommended: area match, then score, fairness for new in top 3
  list.sort((a, b) => {
    const sa = stats.get(a.id)!;
    const sb = stats.get(b.id)!;
    const ma = areaMatch(a);
    const mb = areaMatch(b);
    if (mb !== ma) return mb - ma;
    const scoreA =
      smoothedRating(sa.averageRating, sa.reviewCount) +
      Math.log10(sa.completedCount + 1) * 0.4 +
      (a.fanectoVerified ? 0.05 : 0);
    const scoreB =
      smoothedRating(sb.averageRating, sb.reviewCount) +
      Math.log10(sb.completedCount + 1) * 0.4 +
      (b.fanectoVerified ? 0.05 : 0);
    return scoreB - scoreA;
  });

  // Fair chance: guarantee at least one new inspector in top 3 if any exist
  const newOnes = list.filter((u) => stats.get(u.id)?.isNew);
  if (newOnes.length > 0) {
    const top3 = list.slice(0, 3);
    if (!top3.some((u) => stats.get(u.id)?.isNew)) {
      const firstNew = newOnes[0];
      const without = list.filter((u) => u.id !== firstNew.id);
      return [without[0], firstNew, ...without.slice(1)].filter(Boolean);
    }
  }
  return list;
}

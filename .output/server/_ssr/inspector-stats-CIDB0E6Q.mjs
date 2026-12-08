//#region node_modules/.nitro/vite/services/ssr/assets/inspector-stats-CIDB0E6Q.js
var REPORT_DONE = /* @__PURE__ */ new Set([
	"report_ready",
	"completed",
	"settlement_pending",
	"settled"
]);
function selectInspectorStats(inspector, inspections, reviews) {
	const derivedCompleted = inspections.filter((i) => i.inspectorId === inspector.id && REPORT_DONE.has(i.status) && ![
		"cancelled",
		"declined",
		"access_declined",
		"no_show"
	].includes(i.status)).length;
	const seedCompleted = inspector.completedInspections ?? 0;
	const completedCount = derivedCompleted + seedCompleted;
	const reviewRows = reviews.filter((r) => r.targetUserId === inspector.id && r.status === "visible");
	const ratingFromInspections = inspections.filter((i) => i.inspectorId === inspector.id && i.ratingSubmitted && typeof i.clientRating === "number" && !reviewRows.some((r) => r.interactionId === i.id));
	const allRatings = [...reviewRows.map((r) => r.rating), ...ratingFromInspections.map((i) => i.clientRating)];
	const seedReviews = inspector.reviewCount ?? 0;
	const reviewCount = allRatings.length + (allRatings.length === 0 ? seedReviews : 0);
	let averageRating = null;
	if (allRatings.length > 0) averageRating = Math.round(allRatings.reduce((a, b) => a + b, 0) / allRatings.length * 10) / 10;
	else if (seedReviews > 0 && typeof inspector.rating === "number") averageRating = inspector.rating;
	return {
		completedCount,
		reviewCount,
		averageRating,
		serviceAreas: inspector.serviceAreas ?? [],
		nextAvailableAt: null,
		hasReviews: reviewCount > 0,
		seedBaseline: {
			completed: seedCompleted,
			rating: inspector.rating,
			reviews: seedReviews
		},
		isNew: completedCount === 0 && reviewCount === 0
	};
}
/** Bayesian-smoothed rating; unreviewed inspectors get neutral prior (not a penalty). */
function smoothedRating(avg, n, prior = 4, priorWeight = 5) {
	if (n <= 0 || avg == null) return prior;
	return (avg * n + prior * priorWeight) / (n + priorWeight);
}
function sortInspectors(inspectors, mode, stats, propertyArea, propertyCity) {
	const list = [...inspectors];
	const areaMatch = (u) => {
		const areas = (u.serviceAreas ?? []).map((a) => a.toLowerCase());
		const area = (propertyArea ?? "").toLowerCase();
		const city = (propertyCity ?? "").toLowerCase();
		if (area && areas.some((a) => a.includes(area) || area.includes(a))) return 1;
		if (city && areas.some((a) => a.includes(city) || city.includes(a))) return 1;
		return 0;
	};
	if (mode === "highest_rated") return list.sort((a, b) => {
		const sa = stats.get(a.id);
		const sb = stats.get(b.id);
		const ra = smoothedRating(sa.averageRating, sa.reviewCount);
		const rb = smoothedRating(sb.averageRating, sb.reviewCount);
		if (!sa.hasReviews && sb.hasReviews) return 1;
		if (sa.hasReviews && !sb.hasReviews) return -1;
		if (rb !== ra) return rb - ra;
		return sb.reviewCount - sa.reviewCount;
	});
	if (mode === "most_experienced") return list.sort((a, b) => stats.get(b.id).completedCount - stats.get(a.id).completedCount);
	if (mode === "soonest") return list.sort((a, b) => a.displayName.localeCompare(b.displayName));
	list.sort((a, b) => {
		const sa = stats.get(a.id);
		const sb = stats.get(b.id);
		const ma = areaMatch(a);
		const mb = areaMatch(b);
		if (mb !== ma) return mb - ma;
		const scoreA = smoothedRating(sa.averageRating, sa.reviewCount) + Math.log10(sa.completedCount + 1) * .4 + (a.fanectoVerified ? .05 : 0);
		return smoothedRating(sb.averageRating, sb.reviewCount) + Math.log10(sb.completedCount + 1) * .4 + (b.fanectoVerified ? .05 : 0) - scoreA;
	});
	const newOnes = list.filter((u) => stats.get(u.id)?.isNew);
	if (newOnes.length > 0) {
		if (!list.slice(0, 3).some((u) => stats.get(u.id)?.isNew)) {
			const firstNew = newOnes[0];
			const without = list.filter((u) => u.id !== firstNew.id);
			return [
				without[0],
				firstNew,
				...without.slice(1)
			].filter(Boolean);
		}
	}
	return list;
}
//#endregion
export { sortInspectors as n, selectInspectorStats as t };

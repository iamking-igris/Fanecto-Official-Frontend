//#region node_modules/.nitro/vite/services/ssr/assets/inspection-earnings-BM9w_gAu.js
function isInspectionPayment(p) {
	return p.kind === "inspection";
}
function selectInspectorEarnings(state, inspectorId) {
	const mine = state.inspections.filter((i) => i.inspectorId === inspectorId);
	const rows = [];
	for (const ins of mine) {
		const payment = state.payments.find((p) => isInspectionPayment(p) && p.inspectionId === ins.id && (p.status === "captured" || p.status === "settled" || p.status === "settlement_pending" || p.status === "refunded"));
		if (!payment) continue;
		const quote = (payment.quoteId ? state.inspectionQuotes.find((q) => q.id === payment.quoteId) : void 0) ?? state.inspectionQuotes.filter((q) => q.inspectionId === ins.id && q.status === "paid").sort((a, b) => (b.version ?? 1) - (a.version ?? 1))[0];
		const payout = state.payouts.find((p) => p.inspectionId === ins.id);
		const refunded = payment.status === "refunded" || ins.refundStatus === "refunded" || ins.refundStatus === "initiated" || ins.refundStatus === "processing";
		const excludedStatus = [
			"cancelled",
			"declined",
			"access_declined",
			"no_show"
		].includes(ins.status);
		let bucket = "excluded";
		if (excludedStatus || refunded) bucket = "excluded";
		else if (payout?.status === "paid") bucket = "paid";
		else if (payout?.status === "failed") bucket = "failed";
		else if (payout?.status === "processing" || ins.payoutStatus === "processing") bucket = "processing";
		else if (ins.reportStatus === "ready" || ins.payoutStatus === "eligible" || [
			"report_ready",
			"completed",
			"settlement_pending",
			"settled"
		].includes(ins.status)) bucket = "eligible";
		else if (ins.payoutStatus === "pending" || payment.status === "captured") bucket = "pending";
		const prop = state.properties.find((p) => p.id === ins.propertyId);
		rows.push({
			inspectionId: ins.id,
			propertyTitle: prop?.title ?? "Property",
			date: ins.completedAt ?? ins.paidAt ?? payment.createdAt,
			quoteId: quote?.id,
			totalPayable: payment.amount,
			fanectoShare: payment.fanectoShare,
			inspectorShare: payment.inspectorShare,
			feeBasisNote: quote && quote.transportFee > 0 ? "Transport treatment in the split is provisional." : "20% Fanecto · 80% inspector on the agreed total.",
			reportStatus: ins.reportStatus ?? "not_submitted",
			payoutStatus: payout?.status ?? ins.payoutStatus ?? "pending",
			payoutId: payout?.id,
			reference: payment.reference,
			refunded,
			bucket
		});
	}
	return rows.sort((a, b) => b.date.localeCompare(a.date));
}
function sumInspectorShare(rows, buckets) {
	return rows.filter((r) => buckets.includes(r.bucket)).reduce((a, r) => a + r.inspectorShare, 0);
}
//#endregion
export { sumInspectorShare as n, selectInspectorEarnings as t };

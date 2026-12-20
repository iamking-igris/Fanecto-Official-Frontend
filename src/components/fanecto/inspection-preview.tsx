import { computeInspectionFees, formatNaira } from "@/lib/fanecto/format";

export function InspectionPreview({ fee, transport }: { fee: number; transport: number }) {
  if (!fee || !Number.isSafeInteger(fee + transport)) return null;
  const quote = computeInspectionFees({ inspectionFee: fee, transportFee: transport });
  return (
    <div className="space-y-1 rounded-xl bg-secondary/60 p-3 text-sm tabular-nums">
      <p>You receive {formatNaira(quote.inspectorShare)}</p>
      <p>Fanecto fee (20%) {formatNaira(quote.fanectoShare)}</p>
      <p className="border-t pt-1 font-medium">Estimated student total {formatNaira(quote.totalPayable)}</p>
    </div>
  );
}

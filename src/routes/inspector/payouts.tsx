import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/fanecto/page-header";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NIGERIAN_BANKS, isValidNuban, maskAccountNumber } from "@/lib/fanecto/banks";
import { formatDate, formatNaira } from "@/lib/fanecto/format";
import { selectInspectorEarnings, sumInspectorShare } from "@/lib/fanecto/inspection-earnings";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/inspector/payouts")({
  component: () => (
    <RoleGate allow={["inspector"]}>
      <PayoutsPage />
    </RoleGate>
  ),
});

function PayoutsPage() {
  const user = useCurrentFanectoUser();
  const accounts = useFanecto((s) => s.payoutAccounts.filter((a) => a.userId === user?.id));
  const account = accounts[0];
  const savePayoutAccount = useFanecto((s) => s.savePayoutAccount);
  const requestPayout = useFanecto((s) => s.requestPayout);
  const payouts = useFanecto((s) => s.payouts.filter((p) => p.inspectorId === user?.id));

  const earnings = useFanecto((s) => {
    if (!user) return { eligible: 0, pending: 0, paid: 0, processing: 0 };
    const rows = selectInspectorEarnings(
      {
        inspections: s.inspections,
        payments: s.payments,
        inspectionQuotes: s.inspectionQuotes,
        payouts: s.payouts,
        properties: s.properties,
      },
      user.id,
    );
    return {
      eligible: sumInspectorShare(rows, ["eligible"]),
      pending: sumInspectorShare(rows, ["pending"]),
      paid: sumInspectorShare(rows, ["paid"]),
      processing: sumInspectorShare(rows, ["processing"]),
    };
  });

  const [editing, setEditing] = useState(!account);
  const [bank, setBank] = useState(account?.bankName ?? "");
  const [bankQuery, setBankQuery] = useState("");
  const [acct, setAcct] = useState("");
  const [name, setName] = useState(account?.accountName ?? "");
  const [consent, setConsent] = useState(false);

  const banks = useMemo(() => {
    const q = bankQuery.trim().toLowerCase();
    if (!q) return NIGERIAN_BANKS;
    return NIGERIAN_BANKS.filter((b) => b.toLowerCase().includes(q));
  }, [bankQuery]);

  if (!user) return null;

  const statusLabel =
    !account
      ? "Not added"
      : account.status === "verified"
        ? "Verified (demo)"
        : account.status === "ready_for_review"
          ? "Saved · demo review"
          : account.status === "awaiting_confirmation"
            ? "Pending confirmation"
            : account.status === "action_required"
              ? "Action required"
              : account.status;

  return (
    <div className="mx-auto max-w-2xl space-y-8 pb-16">
      <PageHeader
        kicker="Payouts"
        title="Bank account & payouts"
        description="Add where Fanecto should send your 80% share after a report is submitted. This is mock frontend storage only — not a real bank transfer or BVN check."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <MoneyTile label="Eligible" value={formatNaira(earnings.eligible)} hint="Report submitted" />
        <MoneyTile label="Processing" value={formatNaira(earnings.processing)} hint="Payout requested" />
        <MoneyTile label="Paid out" value={formatNaira(earnings.paid)} hint="Demo completed" />
      </div>

      {/* Account card */}
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-medium">Payout account</h2>
            <p className="mt-1 text-sm text-muted-foreground">Status: {statusLabel}</p>
          </div>
          {account && !editing ? (
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
              Edit account
            </Button>
          ) : null}
        </div>

        {account && !editing ? (
          <div className="mt-4 space-y-2 rounded-xl bg-secondary/40 px-4 py-3 text-sm">
            <p>
              <span className="text-muted-foreground">Bank · </span>
              {account.bankName}
            </p>
            <p>
              <span className="text-muted-foreground">Account · </span>
              {maskAccountNumber(account.accountNumber)}
            </p>
            <p>
              <span className="text-muted-foreground">Name · </span>
              {account.accountName}
            </p>
            <p className="text-xs text-muted-foreground">
              Demo only. Name lookup is simulated. Never share real credentials in this prototype.
            </p>
          </div>
        ) : (
          <form
            className="mt-4 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!consent) {
                toast.error("Confirm you understand this is a demo payout setup");
                return;
              }
              if (!isValidNuban(acct) && editing) {
                // allow keeping existing if not retyped
                if (!account || acct.replace(/\D/g, "").length > 0) {
                  if (!isValidNuban(acct)) {
                    toast.error("Enter a 10-digit Nigerian account number");
                    return;
                  }
                }
              }
              const number = acct.replace(/\D/g, "") || account?.accountNumber || "";
              if (!isValidNuban(number)) {
                toast.error("Enter a 10-digit Nigerian account number");
                return;
              }
              const res = savePayoutAccount({
                bankName: bank,
                accountNumber: number,
                accountName: name,
                consentText:
                  "I confirm these details are for Fanecto demo payout simulation only and do not constitute real bank verification.",
                resolvedAccountName: name.trim(),
              });
              if (!res.ok) toast.error(res.error ?? "Could not save");
              else {
                toast.success("Payout account saved (demo — not bank-verified)");
                setEditing(false);
                setAcct("");
              }
            }}
          >
            <div>
              <Label>Bank</Label>
              <Input
                className="mt-1.5"
                placeholder="Search banks…"
                value={bankQuery || bank}
                onChange={(e) => {
                  setBankQuery(e.target.value);
                  setBank(e.target.value);
                }}
                list="fanecto-banks"
              />
              <datalist id="fanecto-banks">
                {banks.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>
            <div>
              <Label htmlFor="nuban">Account number (10 digits)</Label>
              <Input
                id="nuban"
                className="mt-1.5"
                inputMode="numeric"
                maxLength={10}
                value={acct}
                onChange={(e) => setAcct(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder={account ? maskAccountNumber(account.accountNumber) : "0123456789"}
              />
            </div>
            <div>
              <Label htmlFor="aname">Account name</Label>
              <Input
                id="aname"
                className="mt-1.5"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="As it appears at the bank"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                In production this would be resolved by a payment provider. Here you enter it for the demo.
              </p>
            </div>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                I understand this is a <strong>demo</strong> payout destination for Fanecto mock workflows, not a real
                bank transfer setup.
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit">Save payout account</Button>
              {account ? (
                <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-medium">Payout history</h2>
          <Button asChild size="sm" variant="outline">
            <Link to="/inspector/earnings">Open earnings</Link>
          </Button>
        </div>
        {payouts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            No payout records yet. Eligible earnings appear after you submit an inspection report. Requesting a payout
            here remains a demo action — no money moves.
          </div>
        ) : (
          <ul className="space-y-2">
            {payouts.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium tabular-nums">{formatNaira(p.amount)}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(p.createdAt)} · {p.status}
                    {account ? ` · ${maskAccountNumber(account.accountNumber)}` : ""}
                  </p>
                </div>
                <span className="text-xs capitalize text-muted-foreground">{p.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function MoneyTile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-display text-xl tabular-nums sm:text-2xl">{value}</p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>
    </div>
  );
}

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { CopyIdButton, PersonChip } from "@/components/fanecto/admin-record-card";
import { Button } from "@/components/ui/button";
import { humanizeRole, humanizeStatus } from "@/lib/fanecto/admin-display";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  standing,
  queue,
  decide,
  appeal,
  type Standing,
} from "@/api/services/rental-safety";

function RecordView({
  account,
  admin = false,
  onChange,
}: {
  account: Standing;
  admin?: boolean;
  onChange: (value: Standing) => void;
}) {
  const [pending, setPending] = useState<{
    action: string;
    id?: string;
    label: string;
  } | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const action = (value: string, label: string, id?: string) => (
    <Button
      size="sm"
      variant="outline"
      onClick={() => {
        setReason("");
        setPending({ action: value, id, label });
      }}
    >
      {label}
    </Button>
  );
  async function submit() {
    if (!pending || busy) return;
    setBusy(true);
    try {
      const result = admin
        ? await decide(account.id, pending.action, reason.trim(), pending.id)
        : await appeal(pending.id!, reason.trim());
      onChange(result);
      setPending(null);
      toast.success(admin ? "Decision saved" : "Appeal submitted");
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Could not save. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <strong>{account.title || account.display?.user?.name || account.name}</strong>
          {(account.subtitle || account.email || account.role) && (
            <p className="text-xs text-muted-foreground">
              {account.subtitle ||
                [account.email, humanizeRole(account.role)].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          <span
            className={
              account.status === "active"
                ? "text-emerald-700"
                : "text-destructive"
            }
          >
            {humanizeStatus(account.status)}
          </span>
          {admin ? <CopyIdButton id={account.id} tone="default" /> : null}
        </div>
      </div>
      {admin && account.display?.user ? (
        <PersonChip person={account.display.user} tone="default" />
      ) : null}
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={
              "h-1.5 flex-1 rounded-full " +
              (i < account.flags ? "bg-primary" : "bg-secondary")
            }
          />
        ))}
      </div>
      <p>
        {account.flags}/4 flags · {account.suspensions} suspensions since last
        reset
      </p>
      {account.until && (
        <p>Read-only until {new Date(account.until).toLocaleString()}</p>
      )}
      {admin && (
        <div className="flex flex-wrap gap-2">
          {account.status === "active"
            ? action("suspend", "Suspend 72h")
            : action("restore", "Restore & reset")}
          {account.status !== "banned" && action("ban", "Ban")}
        </div>
      )}
      {account.cases.map((c) => (
        <div key={c.id} className="border-t pt-3 space-y-2 break-words">
          <p className="text-xs text-muted-foreground">
            {new Date(c.created).toLocaleString()} · {humanizeStatus(c.source)} · {humanizeStatus(c.state)}
          </p>
          <p className="font-medium">{c.reason}</p>
          {c.evidence && (
            <blockquote className="rounded-lg bg-secondary p-2 break-all">
              {c.evidence}
            </blockquote>
          )}
          {c.appeal && <p>Appeal: {c.appeal}</p>}
          {c.resolution && <p>Decision: {c.resolution}</p>}
          <div className="flex flex-wrap gap-2">
            {admin &&
              c.state === "pending" &&
              account.status === "active" &&
              action("confirm", "Confirm flag", c.id)}
            {admin &&
              c.appeal &&
              !c.resolution &&
              action("uphold", "Uphold decision", c.id)}
            {admin &&
              ["pending", "confirmed", "ban", "suspend"].includes(c.state) &&
              action("dismiss", "Dismiss / reverse", c.id)}
            {!admin &&
              !c.appeal &&
              ["confirmed", "ban", "suspend"].includes(c.state) &&
              action("appeal", "Appeal", c.id)}
          </div>
        </div>
      ))}
      <Dialog
        open={!!pending}
        onOpenChange={(o) => {
          if (!o && !busy) setPending(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {pending?.label} · {account.name}
            </DialogTitle>
            <DialogDescription>
              {pending?.action === "restore"
                ? "This clears current penalties and counters but keeps the history. "
                : ""}
              Explain why. Do not include payment or contact details.
            </DialogDescription>
          </DialogHeader>
          <textarea
            aria-label="Reason"
            className="rounded-xl p-3 border bg-background"
            maxLength={300}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <Button disabled={busy || reason.trim().length < 3} onClick={submit}>
            {busy ? "Saving…" : pending?.label}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function SafetyButton() {
  const [open, setOpen] = useState(false);
  const [data, update] = useState<Standing>();
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!open) return;
    let live = true;
    update(undefined);
    setError(false);
    standing()
      .then((r) => {
        if (live) update(r);
      })
      .catch(() => {
        if (live) setError(true);
      });
    return () => {
      live = false;
    };
  }, [open]);
  return (
    <>
      <button
        className="inline-flex items-center gap-1 text-xs font-medium text-primary"
        onClick={() => setOpen(true)}
      >
        <ShieldCheck className="size-4" />
        Account standing
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Rental chat safety</DialogTitle>
            <DialogDescription>
              Four confirmed flags trigger a 72-hour suspension. A third
              suspension results in a ban. You can appeal below.
            </DialogDescription>
          </DialogHeader>
          {data ? (
            <RecordView account={data} onChange={update} />
          ) : error ? (
            "Could not load. Reopen to retry."
          ) : (
            "Loading standing…"
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function SafetyQueue() {
  const [offset, setOffset] = useState(0);
  const [rows, setRows] = useState<Standing[]>();
  const [error, setError] = useState(false);
  const [refresh, reload] = useState(0);
  useEffect(() => {
    let live = true;
    setError(false);
    setRows(undefined);
    queue(offset)
      .then((r) => {
        if (live) setRows(r);
      })
      .catch(() => {
        if (live) setError(true);
      });
    return () => {
      live = false;
    };
  }, [offset, refresh]);
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2>Rental safety & appeals</h2>
        <Button variant="outline" onClick={() => reload(refresh + 1)}>
          Refresh
        </Button>
      </div>
      {error
        ? "Unable to load decisions."
        : !rows
          ? "Loading…"
          : !rows.length
            ? "No more landlords."
            : rows.map((r) => (
                <details
                  key={r.id}
                  className="rounded-xl border bg-card text-card-foreground p-4"
                >
                  <summary className="cursor-pointer text-sm">
                    {r.title || r.display?.user?.name || r.name} · {humanizeStatus(r.status)} · {r.flags}/4 flags{" "}
                    {r.cases.some(
                      (c) =>
                        c.state === "pending" || (c.appeal && !c.resolution),
                    )
                      ? " · Needs review"
                      : ""}
                  </summary>
                  <div className="mt-4">
                    <RecordView
                      admin
                      account={r}
                      onChange={(v) =>
                        setRows((list) =>
                          list?.map((x) => (x.id === v.id ? v : x)),
                        )
                      }
                    />
                  </div>
                </details>
              ))}
      <div className="flex gap-2">
        <Button disabled={!offset} onClick={() => setOffset(offset - 30)}>
          Previous
        </Button>
        <Button
          disabled={rows?.length !== 30}
          onClick={() => setOffset(offset + 30)}
        >
          Next
        </Button>
      </div>
    </section>
  );
}

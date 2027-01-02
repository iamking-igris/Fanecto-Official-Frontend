import { AgreementSkeleton, CardRows } from "@/components/fanecto/page-loading";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ChevronRight, MessageCircle } from "lucide-react";
import { PersonAvatar } from "@/components/fanecto/person-avatar";
import { toast } from "sonner";
import {
  decideAgreement,
  getAgreement,
  listAgreements,
  type Agreement,
  type Terms,
} from "@/api/services/agreements";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProposeAgreementButton } from "@/components/fanecto/propose-agreement-dialog";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { formatDateTime } from "@/lib/fanecto/format";
import {
  AGREEMENT_END_BUTTON_CLASS,
  agreementCanEnd,
  agreementEndLabel,
} from "@/lib/fanecto/agreement-actions";
import { ReportDisputeButton } from "@/components/fanecto/report-dispute";

export function useManagementAgreements() {
  const user = useCurrentFanectoUser();
  const liveRevision = useFanecto((s) => s.agreementsRevision);
  const [state, set] = useState<{
    userId?: string;
    rows: Agreement[];
    error?: string;
    loading: boolean;
  }>({ rows: [], loading: true });
  const [revision, reload] = useState(0);
  useEffect(() => {
    let alive = true;
    if (!user?.id) return;
    set((prev) => ({
      userId: user.id,
      rows: prev.userId === user.id ? prev.rows : [],
      loading: prev.userId !== user.id || prev.rows.length === 0,
    }));
    listAgreements()
      .then((rows) => {
        if (alive) set({ userId: user.id, rows, loading: false });
      })
      .catch((e) => {
        if (alive)
          set((prev) => ({
            userId: user.id,
            rows: prev.userId === user.id ? prev.rows : [],
            loading: false,
            error: String(e.message || e),
          }));
      });
    return () => {
      alive = false;
    };
  }, [user?.id, revision, liveRevision]);
  return {
    ...(state.userId === user?.id
      ? state
      : { rows: [], loading: true, error: undefined }),
    reload: () => reload((n) => n + 1),
  };
}

function Status({ status }: { status: Agreement["status"] }) {
  return (
    <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium capitalize">
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function AgreementList({
  role,
}: {
  role: "landlord" | "agent" | "admin";
}) {
  const { rows, loading, error, reload } = useManagementAgreements();
  const [filter, setFilter] = useState<"all" | Agreement["status"]>("all");
  const visible = rows.filter(a => filter === "all" || a.status === filter);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl">{role === "agent" ? "Management agreements" : "Agent agreements"}</h1>
        {role === "landlord" && (
          <Button asChild>
            <Link to="/landlord/agents">Find an agent</Link>
          </Button>
        )}
        {role === "agent" && (
          <ProposeAgreementButton label="Send proposal" variant="default" />
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        Management begins only when both parties agree. Each agreement covers
        one listing.
      </p>
      {error && (
        <div role="alert">
          {error}{" "}
          <Button variant="outline" onClick={reload}>
            Retry
          </Button>
        </div>
      )}
      {!loading && !error && rows.length === 0 && (
        <p className="text-sm text-muted-foreground">No agreements yet.</p>
      )}
      {role === "agent" && <div className="flex flex-wrap gap-2">{(["all", "pending", "active", "rejected", "ended"] as const).map(status => <Button key={status} size="sm" className="capitalize" variant={filter === status ? "default" : "outline"} onClick={() => setFilter(status)} aria-pressed={filter === status}>{status} · {status === "all" ? rows.length : rows.filter(a => a.status === status).length}</Button>)}</div>}
      {role === "agent" && !loading && !error && rows.length > 0 && visible.length === 0 && <p className="text-sm text-muted-foreground">No {filter} agreements.</p>}
      {loading && !rows.length && <div role="status" aria-label="Loading agreements" aria-busy="true"><CardRows avatar={role === "agent"} actions={role === "agent"} /></div>}
      {visible.map((a) => {
        const content = (
          <>
            <div>
              <p className="font-medium">{a.property_title}</p>
              <p className="text-sm text-muted-foreground">
                {a.landlord_name} · {a.agent_name} · {a.commission}%
              </p>
            </div>
            <Status status={a.status} />
          </>
        );
        const props = {
          params: { id: a.id },
          className: "surface flex items-center justify-between gap-3 p-4",
        };
        return role === "landlord" ? (
          <Link key={a.id} to="/landlord/agreements/$id" {...props}>
            {content}
          </Link>
        ) : role === "agent" ? (
          <article key={a.id} className="surface space-y-3 p-4">
            <div className="flex items-center gap-3">
              <PersonAvatar name={a.landlord_name} src={a.landlord?.avatarUrl ?? undefined} />
              <div className="min-w-0 flex-1"><p className="font-semibold">{a.property_title}</p><p className="text-sm text-muted-foreground">{a.landlord_name} · {a.commission}% commission</p></div>
              <Status status={a.status} />
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t pt-3">
              {a.conversation_id && <Button asChild size="sm" variant="outline"><Link to="/agent/messages" search={{ c: a.conversation_id }}><MessageCircle className="size-4" /> Chat</Link></Button>}
              <Button asChild size="sm"><Link to="/agent/agreements/$id" params={{ id: a.id }}>Open agreement <ChevronRight className="size-4" /></Link></Button>
            </div>
          </article>
        ) : (
          <Link key={a.id} to="/admin/agreements/$id" {...props}>
            {content}
          </Link>
        );
      })}
    </div>
  );
}

export function AgreementDetail({
  id,
  role,
}: {
  id: string;
  role: "landlord" | "agent" | "admin";
}) {
  const { rows, loading, error, reload } = useManagementAgreements();
  const user = useCurrentFanectoUser();
  const refreshProperties = useFanecto((s) => s.loadProperties);
  const loadMyProperties = useFanecto((s) => s.loadMyProperties);
  const liveRevision = useFanecto((s) => s.agreementsRevision);
  const [counter, setCounter] = useState(false);
  const [commission, setCommission] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [busy, setBusy] = useState(false);
  const [fetched, setFetched] = useState<Agreement | null>(null);
  const [fetching, setFetching] = useState(true);
  useEffect(() => {
    let alive = true;
    setFetching(true);
    setFetched(null);
    getAgreement(id)
      .then((row) => {
        if (alive) { setFetched(row); setFetching(false); }
      })
      .catch(() => {
        if (alive) { setFetched(null); setFetching(false); }
      });
    return () => {
      alive = false;
    };
  }, [id, liveRevision]);
  const a = (fetched?.id === id ? fetched : null) ?? rows.find((x) => x.id === id);
  if (!a && (loading || fetching)) return <div role="status" aria-label="Loading agreement" aria-busy="true"><AgreementSkeleton /></div>;
  if (error && !a)
    return (
      <div role="alert">
        {error} <Button onClick={reload}>Retry</Button>
      </div>
    );
  if (!a) return <p>Agreement not found.</p>;
  const agreement = a;
  const canRespond =
    role !== "admin" && a.status === "pending" && a.proposer_id !== user?.id;
  const canEnd = agreementCanEnd(a, role);
  async function act(
    action: "accept" | "reject" | "counter" | "end",
    terms?: Terms,
  ) {
    setBusy(true);
    try {
      setFetched(await decideAgreement(id, agreement.version, action, terms));
      toast.success("Agreement updated.");
      setCounter(false);
      reload();
      void refreshProperties({ force: true });
      void loadMyProperties({ force: true });
      void useFanecto.getState().loadBadges({ force: true });
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Could not update agreement",
      );
      reload();
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {role === "agent" && <Button asChild variant="ghost" size="sm"><Link to="/agent/agreements"><ArrowLeft className="size-4" /> All agreements</Link></Button>}
    <Card className="space-y-5 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl">{a.property_title}</h1>
        <Status status={a.status} />
      </div>
      {role === "agent" ? <div className="flex flex-wrap items-center gap-3 rounded-xl border p-3"><PersonAvatar name={a.landlord_name} src={a.landlord?.avatarUrl ?? undefined} /><div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">Landlord</p><p className="font-medium">{a.landlord_name}</p></div>{a.conversation_id && <Button asChild size="sm" variant="outline"><Link to="/agent/messages" search={{ c: a.conversation_id }}><MessageCircle className="size-4" /> Chat</Link></Button>}</div> : <p>{a.landlord_name} · {a.agent_name}</p>}
      <div className="rounded-xl bg-secondary p-4">
        <p className="text-sm text-muted-foreground">
          Agent commission from rent
        </p>
        <p className="text-2xl font-semibold">{a.commission}%</p>
        <p className="text-sm">
          Separate from the student’s existing platform fee.
        </p>
      </div>
      <div>
        <h2 className="font-medium">Responsibilities and terms</h2>
        <p className="whitespace-pre-wrap break-words text-sm">
          {a.responsibilities}
        </p>
      </div>
      {a.status === "pending" && (
        <p className="text-sm text-muted-foreground">
          {canRespond
            ? "Review the terms and respond."
            : "Waiting for the other party to respond."}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {canRespond && (
          <>
            <Button disabled={busy} onClick={() => void act("accept")}>
              Accept terms
            </Button>
            <Button
              disabled={busy}
              variant="outline"
              onClick={() => {
                setCommission(String(a.commission));
                setResponsibilities(a.responsibilities);
                setCounter(true);
              }}
            >
              Counteroffer
            </Button>
            <Button
              disabled={busy}
              variant="outline"
              onClick={() => void act("reject")}
            >
              Decline
            </Button>
          </>
        )}
        {canEnd && (
          <Button
            variant="outline"
            className={AGREEMENT_END_BUTTON_CLASS}
            disabled={busy}
            onClick={() => {
              if (
                window.confirm(
                  "End this agreement? Future management access will be removed.",
                )
              )
                void act("end");
            }}
          >
            {agreementEndLabel(a.status)}
          </Button>
        )}
        {role !== "admin" ? (
          <ReportDisputeButton
            context={{
              type: "dispute",
              category: "other",
              agreementId: a.id,
              subject: `Agreement dispute · ${a.property_title}`,
            }}
          />
        ) : null}
      </div>
      {counter && canRespond && (
        <form
          className="space-y-3 rounded-xl border p-4"
          onSubmit={(e) => {
            e.preventDefault();
            void act("counter", {
              commission: Number(commission),
              responsibilities,
            });
          }}
        >
          <label className="block text-sm">
            Commission (%)
            <Input
              type="number"
              min="0"
              max="99"
              step="1"
              required
              value={commission}
              onChange={(e) => setCommission(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Responsibilities and terms
            <textarea
              className="mt-1 w-full rounded-lg border bg-background p-3"
              required
              maxLength={3000}
              value={responsibilities}
              onChange={(e) => setResponsibilities(e.target.value)}
            />
          </label>
          <Button disabled={busy} type="submit">
            Send counteroffer
          </Button>
        </form>
      )}
      <div>
        <h2 className="font-medium">History</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {a.history.map((h) => (
            <li key={h.version} className="border-b pb-2">
              <p>
                {h.actor} · {h.action} · {h.commission}%
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDateTime(h.at)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </Card>
    </div>
  );
}

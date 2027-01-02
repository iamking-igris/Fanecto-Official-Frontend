import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getLandlordLead,
  listLandlordLeads,
  openLandlordPitchChat,
  type LandlordLeadCard,
} from "@/api/services/leads";
import { EmptyState, ErrorState } from "@/components/fanecto/empty-state";
import { PageHeader } from "@/components/fanecto/page-header";
import { PersonAvatar } from "@/components/fanecto/person-avatar";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatNaira } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { agentPipeline } from "@/lib/fanecto/agent-leads";
import { ProposeAgreementButton } from "@/components/fanecto/propose-agreement-dialog";
import { useManagementAgreements } from "@/components/fanecto/agreement-view";
import { AgentPipelineCard } from "@/components/fanecto/agent-pipeline-card";
import { Loading } from "@/components/fanecto/loading";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/agent/leads")({
  validateSearch: z.object({ tab: z.enum(["all", "enquiries", "agreements", "landlords"]).optional() }),
  component: () => (
    <RoleGate allow={["agent"]}>
      <View />
    </RoleGate>
  ),
});

function View() {
  const user = useCurrentFanectoUser();
  const conversations = useFanecto(s => s.conversations);
  const load = useFanecto(s => s.loadConversations);
  const loadProperties = useFanecto(s => s.loadMyProperties);
  const loader = useFanecto(s => s.loaders.conversations);
  const { rows, loading, error, reload } = useManagementAgreements();
  const items = agentPipeline(conversations, rows, user?.id ?? "");
  const { tab = "all" } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  useEffect(() => { void load(); void loadProperties(); }, [load, loadProperties]);
  const visible = items.filter(item => tab === "all" || (tab === "enquiries" ? item.kind === "chat" : item.kind === "agreement"));
  const tabs = [
    { id: "all", label: "All", count: items.length },
    { id: "enquiries", label: "Enquiries", count: items.filter(i => i.kind === "chat").length },
    { id: "agreements", label: "Agreements", count: rows.length },
    { id: "landlords", label: "Find landlords" },
  ] as const;
  return (
    <div className="space-y-5">
      <PageHeader title="Leads & agreements" description="Manage enquiries, landlord proposals and your property partnerships." actions={<Button asChild variant="outline"><Link to="/agent/agreements">All agreements</Link></Button>} />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {tabs.map(item => <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => void navigate({ search: { tab: item.id } })} className={cn("min-h-11 rounded-xl px-3 py-2 text-sm font-medium", tab === item.id ? "bg-primary text-primary-foreground" : "bg-card shadow-[var(--shadow-border)]")}>{item.label}{"count" in item ? ` · ${item.count}` : ""}</button>)}
      </div>
      {tab === "landlords" ? <LandlordDiscovery /> : <>
        {(error || loader.error) && <ErrorState body={error || loader.error || "Could not load leads."} onRetry={() => { reload(); void load({ force: true }); }} />}
        {!visible.length && (loading || !loader.loaded && !loader.error) ? <Loading kind="rows" /> : !visible.length ? <EmptyState title="Nothing here yet." body="New enquiries and management proposals will appear here." /> : <div className="grid gap-3 xl:grid-cols-2">{visible.map(item => <AgentPipelineCard key={item.kind + item.id} item={item} userId={user?.id ?? ""} />)}</div>}
      </>}
    </div>
  );
}

function LandlordDiscovery() {
  const navigate = useNavigate();
  const refreshChats = useFanecto((s) => s.loadConversations);
  const [revision, retry] = useState(0);
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [rows, setRows] = useState<LandlordLeadCard[]>([]);
  const [selected, setSelected] = useState<LandlordLeadCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    listLandlordLeads({ q: q.trim() || undefined, city: city.trim() || undefined, area: area.trim() || undefined, limit: 50 })
      .then((cards) => {
        if (active) {
          setRows(cards);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Could not load landlords.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [q, city, area, revision]);

  async function openLead(id: string) {
    try {
      setSelected(await getLandlordLead(id));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load this landlord.");
    }
  }

  async function pitch(id: string) {
    setBusyId(id);
    try {
      const chat = await openLandlordPitchChat(id);
      await refreshChats({ force: true });
      await navigate({ to: "/agent/messages", search: { c: chat.conversation_id || chat.id } });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not open a pitch chat.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Input placeholder="Search landlords" value={q} onChange={(e) => setQ(e.target.value)} />
        <Input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
        <Input placeholder="Area" value={area} onChange={(e) => setArea(e.target.value)} />
      </div>
      {loading ? <p role="status">Loading landlords…</p> : null}
      {error ? <ErrorState body={error} onRetry={() => retry(n => n + 1)} /> : null}
      {!loading && !error && rows.length === 0 ? (
        <EmptyState title="No landlords to pitch yet." body="Landlords with unmanaged listings will appear here." />
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map((row) => (
          <article key={row.id} className="surface space-y-3 p-5">
            <div className="flex items-center gap-3">
              <PersonAvatar name={row.displayName} src={row.avatarUrl ?? undefined} />
              <div className="min-w-0">
                <p className="font-semibold">{row.displayName}</p>
                <p className="text-sm text-muted-foreground">
                  {[row.area, row.city].filter(Boolean).join(", ") || "Location not specified"}
                </p>
              </div>
            </div>
            <p className="line-clamp-2 text-sm">{row.bio || "No bio provided."}</p>
            <p className="text-sm text-muted-foreground">
              {row.unmanagedPropertyCount} unmanaged {row.unmanagedPropertyCount === 1 ? "listing" : "listings"}
              {row.openToManagement ? " · Open to management" : ""}
            </p>
            <ul className="space-y-1 text-sm">
              {row.properties.map((property) => (
                <li key={property.id}>
                  {property.title} · {property.area} · {formatNaira(property.rent_amount)}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => void openLead(row.id)}>
                View listings
              </Button>
              <Button disabled={busyId === row.id} onClick={() => void pitch(row.id)}>
                {busyId === row.id ? "Opening…" : "Pitch management"}
              </Button>
              <ProposeAgreementButton landlordId={row.id} label="Send proposal" />
            </div>
          </article>
        ))}
      </div>
      {selected ? (
        <section className="surface space-y-3 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl">{selected.displayName}&apos;s unmanaged listings</h2>
            <Button variant="ghost" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>
          <ul className="space-y-2">
            {selected.properties.map((property) => (
              <li key={property.id} className="rounded-xl bg-secondary/50 px-3 py-2 text-sm">
                <p className="font-medium">{property.title}</p>
                <p className="text-muted-foreground">
                  {property.area} · {property.status} · {formatNaira(property.rent_amount)}
                </p>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button disabled={busyId === selected.id} onClick={() => void pitch(selected.id)}>
              Pitch management
            </Button>
            <ProposeAgreementButton landlordId={selected.id} label="Send proposal" />
          </div>
        </section>
      ) : null}
    </div>
  );
}

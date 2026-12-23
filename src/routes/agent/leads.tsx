import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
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
import { formatNaira, relativeTime } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { openAgentLeads } from "@/lib/fanecto/agent-leads";
import { ProposeAgreementButton } from "@/components/fanecto/propose-agreement-dialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/agent/leads")({
  component: () => (
    <RoleGate allow={["agent"]}>
      <View />
    </RoleGate>
  ),
});

function View() {
  const [tab, setTab] = useState<"enquiries" | "landlords">("enquiries");
  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Pipeline"
        title="Leads"
        description="Follow seeker enquiries, and find landlords who still need an agent to manage a listing."
      />
      <div className="flex gap-2">
        {(
          [
            ["enquiries", "Enquiries"],
            ["landlords", "Find landlords"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "h-11 rounded-full px-4 text-sm font-medium",
              tab === id ? "bg-primary text-primary-foreground" : "bg-card shadow-[var(--shadow-border)]",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "enquiries" ? <EnquiryLeads /> : <LandlordDiscovery />}
    </div>
  );
}

function EnquiryLeads() {
  const user = useCurrentFanectoUser();
  const users = useFanecto((s) => s.users);
  const leads = useFanecto((s) => openAgentLeads(s.conversations, user?.id ?? ""));
  if (leads.length === 0) {
    return <EmptyState title="No open leads." body="When a seeker messages a listing you manage, it will appear here." />;
  }
  return (
    <ul className="space-y-3">
      {leads.map((c) => {
        const other = users.find((u) => c.participantIds.includes(u.id) && u.id !== user?.id);
        return (
          <li key={c.id} className="surface lift flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="font-medium">{c.title}</p>
              <p className="text-xs text-muted-foreground">
                {other?.displayName} · {relativeTime(c.updatedAt)}
              </p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to="/agent/messages" search={{ c: c.id }}>
                Open
              </Link>
            </Button>
          </li>
        );
      })}
    </ul>
  );
}

function LandlordDiscovery() {
  const navigate = useNavigate();
  const refreshChats = useFanecto((s) => s.loadConversations);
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
  }, [q, city, area]);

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
      {error ? <ErrorState body={error} onRetry={() => setArea((value) => value)} /> : null}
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

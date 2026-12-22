import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  listAgents,
  openAgentChat,
  proposeAgreement,
  type AgentCard,
} from "@/api/services/agreements";
import { listMyProperties, type PropertyDto } from "@/api/services/properties";
import { PageHeader } from "@/components/fanecto/page-header";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { useManagementAgreements } from "@/components/fanecto/agreement-view";

export const Route = createFileRoute("/landlord/agents")({
  component: () => (
    <RoleGate allow={["landlord"]}>
      <View />
    </RoleGate>
  ),
});

function View() {
  const user = useCurrentFanectoUser();
  const navigate = useNavigate();
  const refreshChats = useFanecto((s) => s.loadConversations);
  const { rows: agreements } = useManagementAgreements();
  const [directory, setDirectory] = useState<AgentCard[]>([]);
  const [properties, setProperties] = useState<PropertyDto[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("rating");
  const [selected, setSelected] = useState<AgentCard>();
  const [property, setProperty] = useState("");
  const [commission, setCommission] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const proposalRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (selected)
      proposalRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }, [selected]);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([listAgents(), listMyProperties()])
      .then(([a, p]) => {
        if (active) {
          setDirectory(a);
          setProperties(p);
          setLoading(false);
        }
      })
      .catch((e) => {
        if (active) {
          setError(e.message || "Could not load agents");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [retry, user?.id]);
  const available = properties.filter(
    (p) =>
      p.owner_user_id === user?.id &&
      !p.agent_user_id &&
      !agreements.some(
        (a) =>
          a.property_id === p.id && ["pending", "active"].includes(a.status),
      ),
  );
  const agents = directory
    .filter((a) =>
      [a.display_name, a.area, a.city]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "jobs"
        ? b.completed - a.completed
        : (b.rating ?? 0) - (a.rating ?? 0) || b.review_count - a.review_count,
    );
  return (
    <div className="space-y-6">
      <PageHeader
        title="Find an agent"
        description="Compare agents, discuss your needs and agree on management for your listings."
        actions={
          <Button asChild variant="outline">
            <Link to="/landlord/agreements">My agreements</Link>
          </Button>
        }
      />
      <div className="flex flex-wrap gap-3">
        <Input
          className="min-w-48 flex-1"
          placeholder="Search by name, city or area"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Sort agents"
          className="rounded-lg border bg-background px-3"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="rating">Top rated</option>
          <option value="jobs">Most completed rentals</option>
        </select>
      </div>
      {loading && <p role="status">Loading agents…</p>}
      {error && (
        <div role="alert">
          {error}{" "}
          <Button variant="outline" onClick={() => setRetry((n) => n + 1)}>
            Retry
          </Button>
        </div>
      )}
      {!loading && !error && !agents.length && (
        <p className="text-sm text-muted-foreground">
          No agents match your search.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {agents.map((a) => (
          <article className="surface space-y-4 p-5" key={a.id}>
            <div className="flex gap-3 items-center">
              {a.avatar_url ? (
                <img
                  src={a.avatar_url}
                  alt=""
                  className="size-12 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-12 items-center justify-center rounded-full bg-secondary font-semibold">
                  {a.display_name.slice(0, 1)}
                </div>
              )}
              <div>
                <Link
                  to="/people/$id"
                  params={{ id: a.id }}
                  className="font-semibold hover:underline"
                >
                  {a.display_name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {[a.area, a.city].filter(Boolean).join(", ") ||
                    "Location not specified"}
                </p>
                {a.identity_verified && (
                  <span className="text-xs text-primary">
                    Identity verified
                  </span>
                )}
              </div>
            </div>
            <p className="text-sm line-clamp-2">
              {a.bio || "No bio provided."}
            </p>
            <p className="text-sm text-muted-foreground">
              {a.rating == null
                ? "Not rated yet"
                : `${a.rating}/5 · ${a.review_count} reviews`}{" "}
              · {a.completed} completed rentals
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    const { id } = await openAgentChat(a.id);
                    await refreshChats({ force: true });
                    await navigate({
                      to: "/landlord/messages",
                      search: { c: id },
                    });
                  } catch (e) {
                    toast.error(
                      e instanceof Error ? e.message : "Could not start chat",
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                Message
              </Button>
              <Button
                disabled={busy || !a.eligible}
                onClick={() => {
                  setSelected(a);
                  setProperty("");
                  setCommission("");
                  setResponsibilities("");
                }}
              >
                Propose agreement
              </Button>
            </div>
            {!a.eligible && (
              <p className="text-xs text-muted-foreground">
                Verification required before management.
              </p>
            )}
          </article>
        ))}
      </div>
      {selected && (
        <form
          ref={proposalRef}
          className="surface space-y-4 p-5"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              const a = await proposeAgreement({
                agent_id: selected.id,
                property_id: property,
                commission: Number(commission),
                responsibilities,
              });
              toast.success("Proposal sent to agent.");
              await navigate({
                to: "/landlord/agreements/$id",
                params: { id: a.id },
              });
            } catch (e) {
              toast.error(
                e instanceof Error ? e.message : "Could not send proposal",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <h2 className="font-display text-xl">
            Agreement with {selected.display_name}
          </h2>
          <label className="block text-sm">
            Property
            <select
              className="mt-1 block w-full rounded-lg border bg-background p-2"
              required
              value={property}
              onChange={(e) => setProperty(e.target.value)}
            >
              <option value="">Choose a listing</option>
              {available.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
          {!available.length && (
            <p className="text-sm text-muted-foreground">
              No unassigned listings available. Create a listing or end an
              existing agreement first.
            </p>
          )}
          <label className="block text-sm">
            Commission (%)
            <Input
              type="number"
              min={0}
              max={99}
              step={1}
              required
              value={commission}
              onChange={(e) => setCommission(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Responsibilities and additional terms
            <textarea
              className="mt-1 w-full rounded-lg border bg-background p-3"
              required
              maxLength={3000}
              value={responsibilities}
              onChange={(e) => setResponsibilities(e.target.value)}
            />
          </label>
          <div className="flex gap-2">
            <Button disabled={busy || !available.length} type="submit">
              Send proposal
            </Button>
            <Button
              variant="outline"
              type="button"
              onClick={() => setSelected(undefined)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

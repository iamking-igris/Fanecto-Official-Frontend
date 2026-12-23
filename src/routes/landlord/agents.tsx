import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  listAgents,
  openAgentChat,
  type AgentCard,
} from "@/api/services/agreements";
import { PageHeader } from "@/components/fanecto/page-header";
import { ProposeAgreementButton } from "@/components/fanecto/propose-agreement-dialog";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";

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
  const [directory, setDirectory] = useState<AgentCard[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("rating");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    listAgents()
      .then((a) => {
        if (active) {
          setDirectory(a);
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
              {a.eligible ? (
                <ProposeAgreementButton agentId={a.id} label="Propose agreement" variant="default" />
              ) : (
                <Button disabled>Propose agreement</Button>
              )}
            </div>
            {!a.eligible && (
              <p className="text-xs text-muted-foreground">
                Verification required before management.
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

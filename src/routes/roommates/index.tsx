import { Loading } from "@/components/fanecto/loading";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/fanecto/empty-state";
import { PageHeader } from "@/components/fanecto/page-header";
import { RoommateLanding } from "@/components/fanecto/roommate-landing";
import { useSessionReady } from "@/lib/auth/provider";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ROOMMATE_CONNECTION_FEE } from "@/lib/fanecto/constants";
import { formatDate, formatNaira } from "@/lib/fanecto/format";
import {
  isRoommateListingAvailableForConnection,
  canAccessRoommateChat,
} from "@/lib/fanecto/roommate-logic";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/roommates/")({
  validateSearch: (search: Record<string, unknown>): { tab?: "mine" | "requests" | "sent" } => ({
    tab: search.tab === "mine" || search.tab === "requests" || search.tab === "sent" ? search.tab : undefined,
  }),
  component: RoommatesPage,
});

function RoommatesPage() {
  const ready = useSessionReady();
  const user = useCurrentFanectoUser();
  // Render the public information page for anonymous visitors (including SSR).
  // Never mount the private workspace until the authenticated session is ready.
  if (!ready || !user) return <RoommateLanding />;
  return <RoleGate allow={["student", "seeker"]}><View /></RoleGate>;
}

function Photo({ src, className }: { src?: string; className: string }) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-secondary text-xs text-muted-foreground ${className}`}>
        No photo
      </div>
    );
  }
  return <img src={src} alt="" loading="lazy" decoding="async" className={className} />;
}

function View() {
  const user = useCurrentFanectoUser();
  const loader=useFanecto(s=>s.loaders.roommates);
  const loadRoommates = useFanecto((s) => s.loadRoommates);
  const loadConnections = useFanecto(s => s.loadConnections);
  const payConnection = useFanecto(s => s.payRoommateConnection);
  const listings = useFanecto((s) => s.roommateListings);
  const connections = useFanecto((s) => s.roommateConnections);
  const users = useFanecto((s) => s.users);
  const accept = useFanecto((s) => s.acceptRoommateConnection);
  const decline = useFanecto((s) => s.declineRoommateConnection);
  const setStatus = useFanecto((s) => s.setRoommateListingStatus);
  const [busyId, setBusyId] = useState<string | null>(null);

  const search = Route.useSearch();
  const [tab, setTab] = useState<"browse" | "mine" | "requests" | "sent">(search.tab ?? "browse");
  useEffect(() => setTab(search.tab ?? "browse"), [search.tab]);
  const [q, setQ] = useState("");
  const [gender, setGender] = useState<"all" | "male" | "female">("all");
  const [housing, setHousing] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  const active = useMemo(() => {
    return listings.filter((l) => {
      if (l.status !== "active") return false;
      const hay = `${l.title} ${l.preferredArea} ${l.location} ${l.housingType} ${l.displayName}`.toLowerCase();
      if (q.trim() && !hay.includes(q.toLowerCase())) return false;
      if (gender !== "all" && l.gender !== gender) return false;
      if (housing && !(l.housingType ?? "").toLowerCase().includes(housing.toLowerCase())) return false;
      return true;
    });
  }, [listings, q, gender, housing]);

  useEffect(() => {
    const refresh = () => { void loadRoommates({ force: true }); void loadConnections({ force: true }); };
    refresh();
    const interval = window.setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    return () => { window.clearInterval(interval); window.removeEventListener("focus", refresh); };
  }, [loadRoommates, loadConnections]);

  async function changeStatus(id: string, status: "active" | "paused" | "closed", success: string) {
    setBusyId(id);
    const res = await setStatus(id, status);
    setBusyId(null);
    if (!res.ok) toast.error(res.error ?? "Could not update the listing");
    else toast.success(success);
  }

  const mine = listings.filter((l) => l.creatorId === user?.id);
  const incoming = connections.filter((c) => c.creatorId === user?.id);
  const pendingCount = incoming.filter(c => c.status === "pending").length;
  const outgoing = connections.filter(c => c.seekerId === user?.id);
  const payableCount = outgoing.filter(c => c.status === "approved" || c.status === "checkout_pending").length;
  const labels = { pending: "Awaiting approval", approved: "Approved · awaiting payment", checkout_pending: "Checkout pending", payment_pending: "Previous checkout pending", payment_review: "Payment under review", accepted: "Connected", declined: "Declined", expired: "Expired" };


  const filterControls = (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">Gender of poster</p>
        <div className="flex flex-wrap gap-2">
          {(["all", "male", "female"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              className={cn(
                "min-h-10 rounded-full px-3 text-sm capitalize",
                gender === g ? "bg-primary text-primary-foreground" : "bg-secondary",
              )}
            >
              {g === "all" ? "Any" : g}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">Housing type</p>
        <Input
          placeholder="e.g. Mini-flat"
          value={housing}
          onChange={(e) => setHousing(e.target.value)}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Roommates"
        title="Roommates"
        description="Find a suitable roommate and explore housing opportunities shared by other students and seekers."
        actions={
          <Button asChild>
            <Link to="/roommates/new">Post free</Link>
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["browse", "Browse"],
            ["mine", "My posts"],
            ["requests", `Requests${pendingCount ? ` (${pendingCount})` : ""}`],
            ["sent", `Sent${payableCount ? ` (${payableCount})` : ""}`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "min-h-10 rounded-full px-4 text-sm font-medium",
              tab === id ? "bg-primary text-primary-foreground" : "bg-secondary",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "browse" ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              placeholder="Search location, title…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="max-w-md flex-1"
            />
            <div className="hidden md:block min-w-[220px]">{filterControls}</div>
            <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="md:hidden">
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-4">{filterControls}</div>
                <Button className="mt-4 w-full" onClick={() => setFilterOpen(false)}>
                  Apply
                </Button>
              </SheetContent>
            </Sheet>
          </div>

          {!loader.loaded && !loader.error && !listings.length ? <Loading kind="homes"/> : active.length === 0 ? (
            <EmptyState
              title="No roommate posts match"
              body="Try another search or post your own listing — it's free."
              action={
                <Button asChild>
                  <Link to="/roommates/new">Create a post</Link>
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {active.map((l) => {
                const cover = l.images?.[0];
                const available = isRoommateListingAvailableForConnection(l, connections);
                return (
                  <li key={l.id}>
                    <Link
                      to="/roommates/$id"
                      params={{ id: l.id }}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-[var(--shadow-border)] transition-shadow hover:shadow-md"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
                        <Photo
                          src={cover}
                          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium backdrop-blur">
                          {l.housingType ?? "Housing"}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col gap-2 p-4">
                        <p className="text-xs text-muted-foreground">{l.location}</p>
                        <p className="line-clamp-2 font-medium leading-snug">{l.title}</p>
                        <p className="text-sm tabular-nums text-muted-foreground">
                          {formatNaira(l.budget)}
                          <span className="text-muted-foreground/80"> / year</span>
                          {" · "}
                          {l.roommatesWanted} space{l.roommatesWanted > 1 ? "s" : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">Move-in {formatDate(l.moveIn)}</p>
                        <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
                          {available ? "Available" : "Unavailable"}
                        </p>

                        {l.amenities?.length ? (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {l.amenities.slice(0, 3).map((a) => (
                              <span
                                key={a}
                                className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium"
                              >
                                {a}
                              </span>
                            ))}
                            {l.amenities.length > 3 ? (
                              <span className="text-xs text-muted-foreground">
                                +{l.amenities.length - 3} more
                              </span>
                            ) : null}
                          </div>
                        ) : null}

                        <div className="mt-auto flex items-center gap-2 border-t pt-3">
                          {l.avatarUrl ? (
                            <img
                              src={l.avatarUrl}
                              alt=""
                              className="size-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-medium">
                              {l.displayName.slice(0, 1)}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{l.displayName.split(" ")[0]}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {[l.gender, l.occupation, l.level].filter(Boolean).join(" · ")}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-medium text-primary">View</span>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      ) : null}

      {tab === "mine" ? (
        mine.length === 0 ? (
          <EmptyState
            title="You haven't posted yet"
            body={`Posting and requesting are free. Students only pay ${formatNaira(ROOMMATE_CONNECTION_FEE)} once you approve.`}
            action={
              <Button asChild>
                <Link to="/roommates/new">Create a post</Link>
              </Button>
            }
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {mine.map((l) => {
              const reqCount = connections.filter(
                (c) => c.listingId === l.id && c.status === "pending",
              ).length;
              return (
                <Card key={l.id} className="overflow-hidden p-0">
                  <div className="flex gap-3 p-3">
                    <Photo src={l.images?.[0]} className="size-20 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{l.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {l.location} · {formatNaira(l.budget)}
                      </p>
                      <p className="mt-1 text-xs capitalize text-muted-foreground">
                        {l.status}
                        {reqCount ? ` · ${reqCount} pending request${reqCount > 1 ? "s" : ""}` : ""}
                      </p>
                      {l.status === "active" && l.availabilityConfirmedAt && <p className="mt-1 text-xs text-muted-foreground">Confirm by {new Date(new Date(l.availabilityConfirmedAt).getTime() + 8 * 86400000).toLocaleDateString()}</p>}
                      {l.availabilityRemindedAt && l.status === "active" && <p className="text-xs font-medium text-primary">Please confirm you're still looking.</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t px-3 py-2">
                    <Button asChild size="sm" variant="outline">
                      <Link to="/roommates/$id" params={{ id: l.id }}>
                        View
                      </Link>
                    </Button>
                    {l.status === "active" && <Button size="sm" disabled={busyId === l.id} onClick={() => void changeStatus(l.id, "active", "Availability confirmed for another week")}>Still available</Button>}
                    {l.status === "active" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === l.id}
                        onClick={() => void changeStatus(l.id, "paused", "Listing paused")}
                      >
                        Pause
                      </Button>
                    ) : null}
                    {l.status !== "active" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === l.id}
                        onClick={() => void changeStatus(l.id, "active", "Listing resumed")}
                      >
                        Mark available
                      </Button>
                    ) : null}
                    {l.status !== "closed" ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busyId === l.id}
                        onClick={() => void changeStatus(l.id, "closed", "Listing closed")}
                      >
                        Close
                      </Button>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </ul>
        )
      ) : null}

      {tab === "requests" ? (
        incoming.length === 0 ? (
          <EmptyState
            title="No incoming requests"
            body="Free availability requests appear here. Approve a request and the student can pay to unlock chat."
          />
        ) : (
          <ul className="space-y-3 max-w-2xl">
            {incoming.map((c) => {
              const listing = listings.find((l) => l.id === c.listingId);
              const seeker = users.find((u) => u.id === c.seekerId);
              return (
                <Card key={c.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-medium">
                      {(c.seekerName ?? seeker?.displayName ?? "?").slice(0, 1)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
                        {labels[c.status]}{c.paid ? " · fee paid" : ""}
                      </p>
                      <p className="font-medium">{c.seekerName ?? seeker?.displayName ?? "Student"}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {listing?.title ?? c.listingTitle ?? "Roommate listing"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {c.status === "pending" ? (c.paid ? "Previously paid request." : "No payment taken. Respond within 48 hours.") : c.expiresAt ? `Expires ${new Date(c.expiresAt).toLocaleString()}` : ""}
                      </p>
                    </div>
                  </div>
                  {c.status === "pending" ? <div className="flex shrink-0 gap-2">
                    <Button
                      disabled={busyId === c.id}
                      size="sm"
                      onClick={async () => {
                        setBusyId(c.id);
                        const r = await accept(c.id);
                        setBusyId(null);
                        if (!r.ok) toast.error(r.error ?? "Could not accept");
                        else toast.success(c.paid ? "Accepted — chat unlocked" : "Approved — student can now pay");
                      }}
                    >
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === c.id}
                      onClick={async () => {
                        setBusyId(c.id);
                        const r = await decline(c.id);
                        setBusyId(null);
                        if (!r.ok) toast.error(r.error ?? "Could not decline");
                        else toast.success("Declined");
                      }}
                    >
                      Decline
                    </Button>
                  </div> : canAccessRoommateChat(c) && c.conversationId ? <Button asChild size="sm"><Link to="/messages" search={{ c: c.conversationId }}>Open chat</Link></Button> : null}
                </Card>
              );
            })}
          </ul>
        )
      ) : null}

      {tab === "sent" && (outgoing.length === 0 ? <EmptyState title="No requests sent" body="Find a roommate and send a free request to confirm availability." /> : (
        <ul className="max-w-2xl space-y-3">
          {outgoing.map(c => (
            <Card key={c.id} className="space-y-3 p-4">
              <div><p className="font-medium">{listings.find(l => l.id === c.listingId)?.title ?? c.listingTitle ?? "Roommate listing"}</p>
                <p className="text-sm text-muted-foreground">{labels[c.status]}</p>
                {c.expiresAt && ["pending", "approved", "checkout_pending"].includes(c.status) && <p className="text-xs text-muted-foreground">Expires {new Date(c.expiresAt).toLocaleString()}</p>}
              </div>
              {c.status === "approved" || c.status === "checkout_pending" ? <Button disabled={busyId === c.id} onClick={async () => {
                setBusyId(c.id);
                try {
                  const r = await payConnection(c.id);
                  if (!r.ok) toast.error(r.error ?? "Could not open checkout");
                  else if (r.pending) toast.message("Payment pending. We'll verify automatically.");
                  else toast.success("Payment confirmed — chat unlocked");
                } finally { setBusyId(null); }
              }}>{c.status === "checkout_pending" ? "Resume checkout" : `Pay now · ${formatNaira(c.fee || ROOMMATE_CONNECTION_FEE)}`}</Button>
              : canAccessRoommateChat(c) && c.conversationId ? <Button asChild><Link to="/messages" search={{ c: c.conversationId }}>Open chat</Link></Button>
              : c.status === "expired" && c.paymentStatus ? <Button asChild variant="outline"><Link to="/payments">Check previous payment</Link></Button>
              : null}
              {c.status === "payment_review" && <p className="text-sm text-muted-foreground">Do not pay again. Check your payment history or contact support.</p>}
              {listings.some(l => l.id === c.listingId && l.status === "active") && <Button asChild variant="outline" size="sm"><Link to="/roommates/$id" params={{id: c.listingId}}>View listing</Link></Button>}
            </Card>
          ))}
        </ul>
      ))}
    </div>
  );
}

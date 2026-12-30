import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { usePaymentConfig } from "@/components/fanecto/payment-pending";
import { toast } from "sonner";
import { SmartShell } from "@/components/layout/smart-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROOMMATE_CONNECTION_FEE } from "@/lib/fanecto/constants";
import { formatDate, formatNaira } from "@/lib/fanecto/format";
import {
  canAccessRoommateChat,
  getActiveRoommateConnection,
  isRoommateListingAvailableForConnection,
} from "@/lib/fanecto/roommate-logic";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/roommates/$id")({ component: Detail });

function Detail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const user = useCurrentFanectoUser();
  const listing = useFanecto((s) => s.roommateListings.find((l) => l.id === id));
  const connections = useFanecto((s) => s.roommateConnections);
  const connection = useFanecto((s) =>
    getActiveRoommateConnection(id, user?.id ?? "", s.roommateConnections),
  );
  const conversations = useFanecto((s) => s.conversations);
  const [active, setActive] = useState(0);
  const [paying, setPaying] = useState(false);
  const config = usePaymentConfig();
  const fee = config?.roommate_connection_fee ?? ROOMMATE_CONNECTION_FEE;
  const ready = !!config && config.mode !== "disabled";
  const test = config?.mode === "mock" || config?.mode === "paystack_test";
  const payConnection = useFanecto(s => s.payRoommateConnection);
  const requestConnection = useFanecto(s => s.requestRoommateConnection);
  const loadConnections = useFanecto(s => s.loadConnections);
  const loadRoommates = useFanecto(s => s.loadRoommates);
  useEffect(() => {
    const refresh = () => { void loadConnections({ force: true }); void loadRoommates({ force: true }); };
    refresh();
    const interval = window.setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    return () => { window.clearInterval(interval); window.removeEventListener("focus", refresh); };
  }, [loadConnections, loadRoommates, id]);
  async function request() {
    if (paying) return;
    if (!user) { void navigate({ to: "/login" }); return; }
    setPaying(true);
    try {
      const result = await requestConnection(id);
      if (!result.ok) toast.error(result.error ?? "Could not send request");
      else toast.success("Request sent. No payment taken.");
    } finally { setPaying(false); }
  }
  async function checkout() {
    if (!ready || paying || !connection) return;
    setPaying(true);
    try {
      const result = await payConnection(connection.id);
      if (!result.ok) toast.error(result.error ?? "Could not start checkout");
      else if (result.pending) toast.message("Checkout pending. We check automatically; do not pay again if you already paid.");
      else toast.success("Payment confirmed — chat unlocked");
    } finally { setPaying(false); }
  }

  if (!listing) {
    return (
      <SmartShell allow={["student", "seeker"]}>
        <div className="mx-auto max-w-lg py-16">
          <h1 className="font-display text-2xl">Post not found</h1>
          <Button asChild className="mt-4" variant="outline">
            <Link to="/roommates" search={{ tab: "sent" }}>My roommate requests</Link>
          </Button>
        </div>
      </SmartShell>
    );
  }

  const images = (listing.images ?? []).filter((src) => src.trim().length > 0);
  const isOwner = user?.id === listing.creatorId;
  const conv = conversations.find(
    (c) =>
      c.context === "roommate" &&
      c.id === connection?.conversationId &&
      user &&
      c.participantIds.includes(user.id),
  );
  const chatOpen = canAccessRoommateChat(connection);
  const isListingUnavailable = !isRoommateListingAvailableForConnection(listing, connections);
  const canRequest = !isOwner && !paying && !isListingUnavailable &&
    (!connection || connection.status === "expired");

  return (
    <SmartShell allow={["student", "seeker"]}>
      <div className="mx-auto max-w-5xl space-y-6 pb-10">
        <Link to="/roommates" className="text-sm text-muted-foreground hover:text-foreground">
          ← Roommates
        </Link>

        {/* Gallery */}
        <div className="grid gap-2 lg:grid-cols-[1.4fr_0.6fr]">
          {images.length === 0 ? (
            <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-secondary text-sm text-muted-foreground">
              No photo
            </div>
          ) : (
            <button
              type="button"
              className="overflow-hidden rounded-2xl bg-secondary"
              onClick={() => setActive((a) => (a + 1) % images.length)}
            >
              <img
                src={images[active] ?? images[0]}
                alt=""
                width={1280}
                height={800}
                fetchPriority="high"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </button>
          )}
          <div className="hidden gap-2 lg:grid lg:grid-rows-2">
            {images.slice(1, 3).map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setActive(i + 1)}
                className="overflow-hidden rounded-2xl bg-secondary"
              >
                <img src={src} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
              </button>
            ))}
            {images.length < 2 ? (
              <div className="rounded-2xl bg-secondary" />
            ) : null}
          </div>
          {images.length > 1 ? (
            <div className="flex gap-2 overflow-x-auto lg:hidden">
              {images.map((src, i) => (
                <button key={src} type="button" onClick={() => setActive(i)} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center" aria-label={`Show photo ${i + 1}`}>
                  <img
                    src={src}
                    alt=""
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      "size-16 rounded-lg object-cover",
                      i === active ? "ring-2 ring-primary" : "opacity-70",
                    )}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Roommate opportunity
              </p>
              <h1 className="mt-1 font-display text-3xl font-medium leading-tight">{listing.title}</h1>
              <p className="mt-1 text-muted-foreground">{listing.location}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Info label="Housing" value={listing.housingType ?? "—"} />
              <Info label="Contribution" value={`${formatNaira(listing.budget)}/yr`} />
              <Info
                label="Spaces"
                value={`${listing.roommatesWanted} wanted`}
              />
              <Info label="Move-in" value={formatDate(listing.moveIn)} />
            </div>

            {listing.amenities?.length ? (
              <section>
                <h2 className="font-display text-lg font-medium">Hostel amenities</h2>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {listing.amenities.map((a) => (
                    <li
                      key={a}
                      className="flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm"
                    >
                      <span className="text-primary" aria-hidden>
                        ✓
                      </span>
                      {a}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section>
              <h2 className="font-display text-lg font-medium">About the arrangement</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {listing.bio}
              </p>
            </section>

            <section className="flex gap-4 rounded-2xl border border-border p-4">
              {listing.avatarUrl ? (
                <img
                  src={listing.avatarUrl}
                  alt=""
                  className="size-16 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-secondary text-lg font-medium">
                  {listing.displayName.slice(0, 1)}
                </div>
              )}
              <div>
                <p className="font-medium">{listing.displayName}</p>
                <p className="text-sm text-muted-foreground">
                  {[
                    listing.gender ? listing.gender.charAt(0).toUpperCase() + listing.gender.slice(1) : null,
                    listing.occupation,
                    listing.level,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p className="text-sm text-muted-foreground">{listing.school}</p>
                {listing.lookingFor ? (
                  <p className="mt-2 text-sm">
                    Looking for:{" "}
                    <span className="font-medium capitalize">
                      {listing.lookingFor === "any" ? "Any gender" : listing.lookingFor}
                    </span>
                  </p>
                ) : null}
              </div>
            </section>
          </div>

          <aside>
            <Card className="sticky top-20 space-y-3 p-5">
              {isOwner ? (
                <>
                  <p className="font-medium">Your post</p>
                  <p className="text-sm text-muted-foreground">
                    Free to post. Accept or decline availability requests. Chat opens after the approved student pays.
                  </p>
                  <Button asChild variant="outline" className="w-full">
                    <Link to="/roommates" search={{ tab: "requests" }}>Manage requests</Link>
                  </Button>
                </>
              ) : chatOpen ? (
                <>
                  <p className="font-medium text-primary">Connection accepted</p>
                  <p className="text-sm text-muted-foreground">
                    Your request was approved and payment confirmed. You can now chat.
                  </p>
                  <Button asChild className="w-full">
                    <Link to="/messages" search={connection?.conversationId ? { c: connection.conversationId } : conv ? { c: conv.id } : undefined}>
                      Open chat
                    </Link>
                  </Button>
                </>
              ) : connection?.status === "payment_review" ? (
                <><p className="font-medium">Payment under review</p><p className="text-sm text-muted-foreground">Do not pay again. Check your payment history.</p><Button asChild variant="outline"><Link to="/payments">View payments</Link></Button></>
              ) : connection?.status === "approved" || connection?.status === "checkout_pending" ? (
                <>
                  <p className="font-medium text-primary">Request approved</p>
                  <p className="text-sm text-muted-foreground">The owner confirmed availability. Pay within 24 hours of approval to unlock chat.</p>
                  {connection.expiresAt && <p className="text-xs text-muted-foreground">Pay by {new Date(connection.expiresAt).toLocaleString()}</p>}
                  <p className="text-3xl font-semibold tabular-nums">{formatNaira(connection.fee || fee)}</p>
                  {test && <p className="text-xs text-muted-foreground">Test checkout · no real funds move.</p>}
                  <Button className="w-full" disabled={!ready || paying} onClick={() => void checkout()}>
                    {paying ? "Opening checkout…" : connection.status === "checkout_pending" ? "Resume checkout" : "Pay now"}
                  </Button>
                  {connection.status === "checkout_pending" && <Button asChild variant="outline" className="w-full"><Link to="/payments">Check payment</Link></Button>}
                  {!ready && <p className="text-xs text-muted-foreground">Online checkout is currently unavailable.</p>}
                </>
              ) : connection?.status === "payment_pending" ? (
                <><p className="font-medium">Previous checkout pending</p><Button asChild variant="outline"><Link to="/payments">Check payment</Link></Button></>
              ) : connection?.status === "pending" ? (
                <>
                  <p className="font-medium">Awaiting owner approval</p>
                  <p className="text-sm text-muted-foreground">{connection.paid ? "Your prior payment is confirmed. The owner needs to respond." : "Your request is free. The owner has 48 hours to respond. You'll be notified."}</p>
                  {connection.expiresAt && <p className="text-xs text-muted-foreground">Expires {new Date(connection.expiresAt).toLocaleString()}</p>}
                </>
              ) : connection?.status === "declined" ? (
                <><p className="font-medium">Request declined</p><p className="text-sm text-muted-foreground">{connection.paid ? "Your earlier payment is under refund review." : "No payment was taken. You can browse other listings."}</p></>
              ) : isListingUnavailable ? (
                <><p className="font-medium">Listing unavailable</p><p className="text-sm text-muted-foreground">This post is not accepting new requests.</p></>
              ) : (
                <>
                  {connection?.status === "expired" && <p className="text-sm text-muted-foreground">Your previous request expired. You can send a new one. {connection.paymentStatus && "Check your previous payment before paying again."}</p>}
                  <p className="font-medium">Confirm availability</p>
                  <p className="text-sm text-muted-foreground">Send a free request. Only pay {formatNaira(fee)} once the owner approves. Chat opens after verified payment.</p>
                  <Button className="w-full" disabled={!canRequest} onClick={() => void request()}>
                    {paying ? "Sending…" : "Request to connect"}
                  </Button>
                </>
              )}
            </Card>
          </aside>
        </div>
      </div>
    </SmartShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-secondary/60 px-3 py-2.5">
      <p className="text-xs uppercase tracking-[0.1em] text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-medium">{value}</p>
    </div>
  );
}


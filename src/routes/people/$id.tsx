import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { FanectoVerifiedBadge, IdentityVerifiedBadge } from "@/components/fanecto/badges";
import { PersonAvatar } from "@/components/fanecto/person-avatar";
import { Stars } from "@/components/fanecto/stars";
import { SmartShell } from "@/components/layout/smart-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROLE_LABEL } from "@/lib/fanecto/constants";
import { formatDate, formatDateTime, formatPlace } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { selectInspectorStats } from "@/lib/fanecto/inspector-stats";
import { z } from "zod";

const searchSchema = z.object({
  from: z.string().optional(),
});

export const Route = createFileRoute("/people/$id")({
  component: PersonProfile,
  validateSearch: searchSchema,
});

function PersonProfile() {
  const { id } = Route.useParams();
  const { from } = Route.useSearch();
  const navigate = useNavigate();
  const person = useFanecto((s) => s.users.find((u) => u.id === id));
  const reviews = useFanecto((s) =>
    s.reviews.filter((r) => r.targetUserId === id && r.status === "visible"),
  );
  const users = useFanecto((s) => s.users);
  const inspections = useFanecto((s) => s.inspections);
  const payments = useFanecto((s) => s.payments);
  const properties = useFanecto((s) => s.properties);
  const viewer = useCurrentFanectoUser();

  const loader = useFanecto(s => s.loaders.conversations);
  const chat = useFanecto(s => s.conversations.find(c =>
    viewer && c.participantIds.includes(viewer.id) && c.participantIds.includes(id) &&
    (c.participantProfiles?.[id] || c.participantNames?.[id])
  ));
  const profile = chat?.participantProfiles?.[id];
  const name = profile?.displayName ?? chat?.participantNames?.[id];
  const inbox = viewer && ["landlord", "agent", "inspector"].includes(viewer.role)
    ? `/${viewer.role}/messages` : "/messages";
  const chatUrl = from?.startsWith(inbox + "?c=") ? from
    : chat ? `${inbox}?c=${encodeURIComponent(chat.id)}` : inbox;
  const returnTo = from?.startsWith("/") && !from.startsWith("//") && !from.includes("\\")
    ? from : chatUrl;

  // AppShell loads the signed-in viewer's chats, including on a hard refresh.
  // A chat identity is not a full account. Do not infer ratings or jobs from it.
  if (!person) {
    const loading = viewer && !loader.loaded && !loader.error;
    return (
      <SmartShell allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}>
        <div className="mx-auto max-w-lg space-y-4 py-5">
          <button type="button" className="text-sm text-muted-foreground hover:text-foreground"
            onClick={() => void navigate({ href: returnTo })}>← Back</button>
          {name ? (
            <Card className="flex flex-col items-center gap-3 p-6 text-center">
              <PersonAvatar name={name} src={profile?.avatar} large />
              <h1 className="max-w-full break-words font-display text-2xl">{name}</h1>
              {profile && (
                <>
                  <p className="text-sm text-muted-foreground">
                    {ROLE_LABEL[profile.role]} · Member since {formatDate(profile.joinedAt)}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {profile.identityVerified && <IdentityVerifiedBadge compact />}
                    <FanectoVerifiedBadge user={profile} />
                  </div>
                </>
              )}
              <Button onClick={() => void navigate({ href: chatUrl })}>
                Back to chat
              </Button>
            </Card>
          ) : !viewer ? (
            <p role="status" className="text-sm text-muted-foreground">Sign in to view chat profiles.</p>
          ) : loading ? (
            <p role="status">Loading profile…</p>
          ) : loader.error ? (
            <div role="alert">
              <p>Could not load this profile.</p>
              <Button className="mt-4" onClick={() => void useFanecto.getState().loadConversations({ force: true })}>Retry</Button>
            </div>
          ) : <h1 className="font-display text-2xl">Profile not found</h1>}
        </div>
      </SmartShell>
    );
  }

  const inspStats =
    person.role === "inspector"
      ? selectInspectorStats(person, inspections, reviews)
      : null;
  const avg =
    inspStats?.averageRating ??
    (reviews.length > 0
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
      : person.rating);
  const reviewCount = inspStats?.reviewCount ?? (reviews.length || person.reviewCount || 0);

  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  // Completed jobs — role-aware, non-private
  const completedInspections =
    person.role === "inspector"
      ? inspections.filter(
          (i) =>
            i.inspectorId === person.id &&
            ["report_ready", "completed", "settlement_pending", "settled"].includes(i.status),
        )
      : [];
  const completedCountDisplay =
    inspStats?.completedCount ?? completedInspections.length;

  const completedRentalsAsProvider =
    person.role === "landlord" || person.role === "agent"
      ? payments.filter((p) => {
          if (p.kind !== "rental" || p.status !== "captured") return false;
          const row = p as { landlordId?: string; agentId?: string };
          return row.landlordId === person.id || row.agentId === person.id;
        })
      : [];

  // Students/seekers: no public rental history
  const showJobs =
    person.role === "inspector" || person.role === "landlord" || person.role === "agent";

  return (
    <SmartShell allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}>
      <div className="mx-auto max-w-2xl space-y-6 pb-10">
        <button
          type="button"
          className="text-sm text-muted-foreground hover:text-foreground"
          onClick={() => {
            if (from) {
              void navigate({ href: returnTo });
            } else if (window.history.length > 1) {
              window.history.back();
            } else {
              void navigate({ to: "/messages" });
            }
          }}
        >
          ← Back
        </button>

        <div className="flex flex-wrap items-start gap-4">
          <PersonAvatar name={person.displayName} src={profile ? profile.avatar : person.avatar} large />
          <div className="min-w-0 flex-1 space-y-2">
            <h1 className="font-display text-2xl font-medium tracking-tight sm:text-3xl">
              {person.displayName}
            </h1>
            <p className="text-sm text-muted-foreground">
              {ROLE_LABEL[person.role]}
              {person.joinedAt ? ` · Member since ${formatDate(person.joinedAt)}` : ""}
            </p>
            <div className="flex flex-wrap gap-2">
              {person.verificationStatus === "verified" ? <IdentityVerifiedBadge compact /> : null}
              <FanectoVerifiedBadge user={person} />
            </div>
            {person.serviceAreas?.length ? (
              <p className="text-sm text-muted-foreground">
                Service areas: {person.serviceAreas.join(", ")}
              </p>
            ) : formatPlace(person.area, person.city) ? (
              <p className="text-sm text-muted-foreground">{formatPlace(person.area, person.city)}</p>
            ) : null}
            {person.bio ? (
              <p className="text-sm leading-relaxed text-muted-foreground">{person.bio}</p>
            ) : null}
          </div>
        </div>

        {/* Ratings */}
        <Card className="space-y-3 p-4">
          <h2 className="text-sm font-semibold">Ratings</h2>
          {reviewCount > 0 && avg != null ? (
            <>
              <div className="flex items-center gap-3">
                <Stars value={avg} count={reviewCount} />
                <span className="text-sm text-muted-foreground">
                  {avg} · {reviewCount} review{reviewCount === 1 ? "" : "s"}
                </span>
              </div>
              {reviews.length > 0 ? (
                <div className="space-y-1">
                  {dist.map(({ star, count }) => (
                    <div key={star} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="w-4">{star}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-primary/70"
                          style={{
                            width: `${reviews.length ? (count / reviews.length) * 100 : 0}%`,
                          }}
                        />
                      </div>
                      <span className="w-4 text-right">{count}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No reviews yet</p>
          )}
        </Card>

        {/* Written reviews */}
        {reviews.length > 0 ? (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold">Reviews</h2>
            <ul className="space-y-2">
              {reviews.map((r) => {
                const reviewer = users.find((u) => u.id === r.reviewerId);
                return (
                  <li key={r.id} className="rounded-xl border border-border bg-card p-3">
                    <div className="flex items-center justify-between gap-2">
                      <Stars value={r.rating} />
                      <span className="text-[11px] text-muted-foreground">
                        {formatDate(r.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground capitalize">
                      {r.interactionType}
                      {reviewer ? ` · ${reviewer.displayName.split(" ")[0]}` : ""}
                    </p>
                    {r.text ? (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {/* Past jobs */}
        {showJobs ? (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold">Past jobs</h2>
            {person.role === "inspector" ? (
              completedInspections.length === 0 ? (
                <p className="text-sm text-muted-foreground">No completed jobs yet</p>
              ) : (
                <ul className="space-y-2">
                  {completedInspections.map((i) => {
                    const prop = properties.find((p) => p.id === i.propertyId);
                    return (
                      <li
                        key={i.id}
                        className="rounded-xl border border-border bg-card px-3 py-2.5 text-sm"
                      >
                        <p className="font-medium">
                          Inspection
                          {prop ? ` · ${prop.area}` : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Completed
                          {i.completedAt || i.submittedAt
                            ? ` · ${formatDate(i.completedAt ?? i.submittedAt!)}`
                            : ""}
                          {i.report ? " · Report submitted" : ""}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )
            ) : completedRentalsAsProvider.length === 0 ? (
              <p className="text-sm text-muted-foreground">No completed jobs yet</p>
            ) : (
              <ul className="space-y-2">
                {completedRentalsAsProvider.slice(0, 8).map((p) => (
                  <li
                    key={p.id}
                    className="rounded-xl border border-border bg-card px-3 py-2.5 text-sm"
                  >
                    <p className="font-medium">Completed rental transaction</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(p.createdAt)} · On Fanecto
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {person.role === "inspector" && (completedCountDisplay > 0 || person.completedInspections) ? (
              <p className="text-xs text-muted-foreground">
                Platform total: {person.completedInspections} completed inspections
              </p>
            ) : null}
          </section>
        ) : null}

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Identity verification and Fanecto Verified are separate. Ratings reflect completed Fanecto
          interactions only. They do not prove legal ownership of a property or guarantee a person&apos;s
          character.
        </p>

        {viewer?.id === person.id ? (
          <Button asChild variant="outline">
            <Link to="/profile">Edit your profile</Link>
          </Button>
        ) : null}
      </div>
    </SmartShell>
  );
}

import { useSessionReady } from "@/lib/auth/provider";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { SmartShell } from "@/components/layout/smart-shell";
import { PersonAvatar } from "@/components/fanecto/person-avatar";
import {
  ProviderDetails,
  useProvider,
} from "@/components/fanecto/provider-profile";
import { PageSkeleton, ProfileSkeleton } from "@/components/fanecto/page-loading";
import { ErrorState } from "@/components/fanecto/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROLE_LABEL } from "@/lib/fanecto/constants";
import { formatDate } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { ReportDisputeButton } from "@/components/fanecto/report-dispute";

export const Route = createFileRoute("/people/$id")({
  component: PersonProfile,
  validateSearch: z.object({ from: z.string().optional() }),
});

function PersonProfile() {
  const { id } = Route.useParams();
  const { from } = Route.useSearch();
  const navigate = useNavigate();
  const viewer = useCurrentFanectoUser();
  const chat = useFanecto((s) =>
    s.conversations.find(
      (c) =>
        viewer &&
        c.participantIds.includes(viewer.id) &&
        c.participantIds.includes(id),
    ),
  );
  const peer = chat?.participantProfiles?.[id];
  const limited = peer && (peer.role === "student" || peer.role === "seeker");
  const ready = useSessionReady();
  const contacts = useFanecto((s) => s.loaders.conversations);
  const restoringChat =
    !peer &&
    from?.includes("/messages?c=") &&
    !contacts.loaded &&
    !contacts.error;
  const { data, error, retry } = useProvider(
    !ready || limited || restoringChat ? undefined : id,
  );
  if (!ready)
    return <PageSkeleton />;
  const inbox =
    viewer?.role === "admin"
      ? "/admin/communications"
      : viewer && ["landlord", "agent", "inspector"].includes(viewer.role)
        ? "/" + viewer.role + "/messages"
        : "/messages";
  const back =
    from && /^\/(?!\/)/.test(from) && !/[\\\s]/.test(from)
      ? from
      : chat
        ? inbox + "?c=" + encodeURIComponent(chat.id)
        : inbox;
  const inChat = back.startsWith(inbox + "?c=");
  return (
    <SmartShell
      allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}
    >
      <div className="mx-auto max-w-2xl space-y-4 py-4 pb-10 [overflow-wrap:anywhere]">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void navigate({ href: back })}
          >
            {inChat ? "Back to chat" : "← Back"}
          </Button>
          {viewer && viewer.id !== id ? (
            <ReportDisputeButton
              key={id}
              label="Report profile"
              context={{
                type: "report",
                category: "behaviour",
                againstUserId: id,
                subject: "Reported profile",
              }}
            />
          ) : null}
        </div>
        {!viewer ? (
          <Button asChild>
            <Link to="/login">Sign in to view this profile</Link>
          </Button>
        ) : limited ? (
          <Card className="flex flex-col items-center gap-3 p-6 text-center">
            <PersonAvatar name={peer.displayName} src={peer.avatar} large />
            <h1 className="font-display text-2xl">{peer.displayName}</h1>
            <p className="text-sm text-muted-foreground">
              {ROLE_LABEL[peer.role]} · Member since {formatDate(peer.joinedAt)}
            </p>
          </Card>
        ) : data ? (
          <ProviderDetails key={id} p={data} reload={retry} />
        ) : error ? (
          <ErrorState body="This profile is unavailable." onRetry={retry} />
        ) : (
          <div role="status" aria-label="Loading profile" aria-busy="true"><ProfileSkeleton person /></div>
        )}
        {viewer?.id === id && (
          <Button asChild variant="outline">
            <Link to="/profile">Edit your profile</Link>
          </Button>
        )}
      </div>
    </SmartShell>
  );
}

import { useAlertBadge } from "@/lib/fanecto/alert-badge";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { relativeTime } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { ChatPersonName } from "@/components/fanecto/chat-person-name";
import { mergeChatPerson } from "@/lib/fanecto/chat-verification";
import { rewriteAdminInboxHref } from "@/lib/fanecto/admin-links";
import { cn } from "@/lib/utils";

export function NotificationCenter({ dark }: { dark?: boolean }) {
  const user = useCurrentFanectoUser();
  const { enabled } = useAlertBadge(user?.id);
  const notifications = useFanecto((s) =>
    s.notifications.filter((n) => n.recipientId === user?.id),
  );
  const localUnread = notifications.filter((n) => !n.read).length;
  const badgeUnread = useFanecto((s) => s.badges?.unread_notifications ?? 0);
  const unread = Math.max(localUnread, badgeUnread);
  const markNotificationsRead = useFanecto((s) => s.markNotificationsRead);
  const conversations = useFanecto((s) => s.conversations);
  const users = useFanecto((s) => s.users);

  return (
    <Sheet
      onOpenChange={(open) => {
        if (open && user) markNotificationsRead(user.id);
      }}
    >
      <SheetTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className={cn(
            "relative",
            dark && "text-ops-foreground hover:bg-ops-foreground/10",
          )}
          aria-label={
            unread ? `${unread} unread notifications` : "Notifications"
          }
        >
          <Bell className="size-4" />
          {enabled && unread > 0 ? (
            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-primary" />
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent
        className={cn(
          "overflow-y-auto [overflow-wrap:anywhere]",
          dark && "border-ops-foreground/10 bg-ops text-ops-foreground",
        )}
      >
        <SheetHeader>
          <SheetTitle className={dark ? "text-ops-foreground" : undefined}>
            Alerts
          </SheetTitle>
        </SheetHeader>
        <ul className="mt-6 space-y-2">
          {notifications.length === 0 ? (
            <li
              className={cn(
                "text-sm",
                dark ? "text-ops-muted" : "text-muted-foreground",
              )}
            >
              No alerts yet.
            </li>
          ) : (
            notifications.map((n) => {
              const conversationId = n.href?.match(/[?&](?:c|id)=([^&]+)/)?.[1];
              const conversation = conversationId
                ? conversations.find((row) => row.id === decodeURIComponent(conversationId))
                : undefined;
              const peerId = conversation?.participantIds.find((id) => id !== user?.id);
              const person = peerId
                ? mergeChatPerson(
                    peerId,
                    conversation?.participantProfiles?.[peerId],
                    users.find((row) => row.id === peerId),
                    conversation?.participantNames?.[peerId],
                  )
                : null;
              return (
              <li key={n.id}>
                <a
                  href={n.href ? rewriteAdminInboxHref(n.href) : "/"}
                  className={cn(
                    "block rounded-xl px-3 py-3",
                    dark
                      ? "bg-ops-foreground/5 hover:bg-ops-foreground/10"
                      : "bg-secondary hover:bg-muted",
                    !n.read && "ring-1 ring-primary/30",
                  )}
                >
                  {person ? (
                    <ChatPersonName
                      name={n.title}
                      person={person}
                      nameClassName="text-sm font-medium"
                    />
                  ) : (
                    <p className="text-sm font-medium">{n.title}</p>
                  )}
                  <p
                    className={cn(
                      "mt-0.5 text-xs",
                      dark ? "text-ops-muted" : "text-muted-foreground",
                    )}
                  >
                    {n.body}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-xs",
                      dark ? "text-ops-muted" : "text-muted-foreground",
                    )}
                  >
                    {relativeTime(n.createdAt)}
                  </p>
                </a>
              </li>
              );
            })
          )}
        </ul>
      </SheetContent>
    </Sheet>
  );
}

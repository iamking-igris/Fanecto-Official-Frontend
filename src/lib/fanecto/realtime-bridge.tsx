import { useEffect } from "react";
import { toast } from "sonner";
import { hasAccessToken } from "@/api/session";
import { isBackendConfigured } from "@/api/config";
import { applyMessagingLiveEvent } from "@/api/services/messaging";
import { useSessionReady } from "@/lib/auth/provider";
import { ChatPersonName } from "@/components/fanecto/chat-person-name";
import { mergeChatPerson } from "@/lib/fanecto/chat-verification";
import {
  createLiveUpdatesClient,
  setLiveUpdatesConnected,
  setSharedLiveUpdatesClient,
} from "@/lib/fanecto/live-updates";
import { badgesFromLiveEvent, createDebouncedLiveRefresh, messageRefreshConversationIds } from "@/lib/fanecto/live-refresh";
import { useFanecto } from "@/lib/fanecto/store";

/**
 * Boots badge counts and the live-update socket after session restore.
 * Skips cleanly when the API URL or token is missing.
 */
export function RealtimeBridge() {
  const ready = useSessionReady();
  const userId = useFanecto((s) => s.sessionUserId);

  useEffect(() => {
    if (!ready || !userId || !hasAccessToken() || !isBackendConfigured()) {
      setLiveUpdatesConnected(false);
      return;
    }

    const store = useFanecto.getState();
    void Promise.all([
      store.loadBadges(),
      store.loadNotifications(),
      store.loadConversations(),
      store.loadInspections(),
    ]);

    const refresh = createDebouncedLiveRefresh((targets, events) => {
      const current = useFanecto.getState();
      if (current.sessionUserId !== userId) return;
      if (targets.has("conversations")) void current.loadConversations({ force: true });
      if (targets.has("messages")) {
        for (const conversationId of messageRefreshConversationIds(events, current.activeConversationId)) {
          void current.loadMessages(conversationId, { force: true }).catch(() => {
            // A transient refresh failure must not erase cached messages or
            // turn a successfully committed send into a page error.
          });
        }
      }
      if (targets.has("agreements")) current.bumpAgreementsRevision();
      if (targets.has("inspections")) void current.loadInspections({ force: true });
      if (targets.has("notifications")) {
        const markAll = events.some(
          (event) => event.type === "notification.updated" && event.payload.all === true,
        );
        if (markAll) {
          useFanecto.setState((s) => ({
            notifications: s.notifications.map((n) =>
              n.recipientId === userId ? { ...n, read: true } : n,
            ),
          }));
        }
        void current.loadNotifications({ force: true });
      }
      if (targets.has("badges")) void current.loadBadges({ force: true });
      if (targets.has("properties")) {
        void current.loadProperties({ force: true });
        const role = current.currentUser()?.role;
        if (role === "landlord" || role === "agent" || role === "admin") {
          void current.loadMyProperties({ force: true });
        }
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("fanecto:live", { detail: events }));
      }
    });

    const client = createLiveUpdatesClient({
      onEvent: (event) => {
        const badges = badgesFromLiveEvent(event);
        if (badges && useFanecto.getState().sessionUserId === userId) useFanecto.getState().setBadges(badges);
        if (event.type === "message.created" || event.type === "conversation.updated") {
          const current = useFanecto.getState();
          if (current.sessionUserId === userId) {
            try {
              const next = applyMessagingLiveEvent(
                current.conversations,
                current.messages,
                event,
                current.users,
              );
              if (next.conversations !== current.conversations || next.messages !== current.messages) {
                useFanecto.setState({
                  conversations: next.conversations,
                  messages: next.messages,
                });
              }
            } catch {
              // Ignore an unexpected live payload shape; the REST refresh
              // below still runs. Do not expose message contents in logs.
            }
          }
        }
        if (event.type === "message.created") {
          const current = useFanecto.getState();
          const senderId = typeof event.payload.sender_id === "string" ? event.payload.sender_id : "";
          const conversationId = typeof event.payload.conversation_id === "string" ? event.payload.conversation_id : "";
          if (
            senderId &&
            senderId !== userId &&
            conversationId &&
            current.activeConversationId !== conversationId
          ) {
            const conversation = current.conversations.find((row) => row.id === conversationId);
            const person = mergeChatPerson(
              senderId,
              conversation?.participantProfiles?.[senderId],
              current.users.find((user) => user.id === senderId),
              conversation?.participantNames?.[senderId],
            );
            const preview =
              typeof event.payload.body === "string" && event.payload.body
                ? event.payload.body
                : "New message";
            toast.message(
              <ChatPersonName
                name={person?.displayName || conversation?.participantNames?.[senderId] || "New message"}
                person={person}
                nameClassName="font-semibold"
              />,
              { description: preview },
            );
          }
        }
        refresh.push(event);
      },
      onStatus: (status) => {
        setLiveUpdatesConnected(status === "open");
        if (status === "open") void useFanecto.getState().loadBadges({ force: true });
      },
    });
    setSharedLiveUpdatesClient(client);
    client.start();

    const refreshBadges = () => {
      if (document.visibilityState === "visible" && useFanecto.getState().sessionUserId === userId) {
        void useFanecto.getState().loadBadges({ force: true });
      }
    };
    const onVisible = () => {
      client.handleVisibilityOrNetwork();
      refreshBadges();
    };
    // Recover missed events (including an unavailable socket or another server worker).
    const badgeTimer = window.setInterval(refreshBadges, 30_000);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    window.addEventListener("offline", onVisible);
    window.addEventListener("pageshow", onVisible);

    return () => {
      window.clearInterval(badgeTimer);
      refresh.dispose();
      client.stop();
      setSharedLiveUpdatesClient(null);
      setLiveUpdatesConnected(false);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
      window.removeEventListener("offline", onVisible);
      window.removeEventListener("pageshow", onVisible);
    };
  }, [ready, userId]);

  return null;
}

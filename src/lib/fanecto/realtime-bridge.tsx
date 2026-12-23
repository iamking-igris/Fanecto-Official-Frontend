import { useEffect } from "react";
import { hasAccessToken } from "@/api/session";
import { isBackendConfigured } from "@/api/config";
import { useSessionReady } from "@/lib/auth/provider";
import {
  createLiveUpdatesClient,
  setLiveUpdatesConnected,
  setSharedLiveUpdatesClient,
} from "@/lib/fanecto/live-updates";
import { badgesFromLiveEvent, createDebouncedLiveRefresh } from "@/lib/fanecto/live-refresh";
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
        const conversationId =
          events
            .map((event) => event.payload.conversation_id ?? event.payload.id)
            .find((value): value is string => typeof value === "string" && value.length > 0) ??
          current.activeConversationId;
        if (conversationId) void current.loadMessages(conversationId, { force: true });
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
        if (badges) useFanecto.getState().setBadges(badges);
        refresh.push(event);
      },
      onStatus: (status) => {
        setLiveUpdatesConnected(status === "open");
      },
    });
    setSharedLiveUpdatesClient(client);
    client.start();

    const onVisible = () => client.handleVisibilityOrNetwork();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    window.addEventListener("offline", onVisible);
    window.addEventListener("pageshow", onVisible);

    return () => {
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

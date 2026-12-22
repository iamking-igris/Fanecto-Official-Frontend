import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getAccessToken } from "@/api/session";
import { presenceSocketUrl, type ChatActivity, type PresenceSnapshot } from "@/api/services/presence";
import { useFanecto } from "@/lib/fanecto/store";

const EMPTY: PresenceSnapshot = { peers: {}, activities: {} };
type Activity = { conversationId: string; kind: ChatActivity; at: number };
type PresenceContextValue = PresenceSnapshot & {
  activity: (conversationId?: string, kind?: ChatActivity) => void;
};
const PresenceContext = createContext<PresenceContextValue>({ ...EMPTY, activity: () => {} });
export const usePresence = () => useContext(PresenceContext);

/** One socket per signed-in visible tab; the inbox is not required to be open. */
export function PresenceProvider({ ready, children }: { ready: boolean; children: ReactNode }) {
  const userId = useFanecto(s => s.sessionUserId);
  const [state, setState] = useState<{ id: string; data: PresenceSnapshot } | null>(null);
  const socket = useRef<WebSocket | null>(null);
  const current = useRef<Activity | null>(null);
  const lastSent = useRef(0);
  const confirmed = useRef(false);

  const sendActivity = useCallback(() => {
    const ws = socket.current;
    if (!confirmed.current || ws?.readyState !== WebSocket.OPEN) return;
    const a = current.current;
    if (a?.kind === "typing" && Date.now() - a.at > 4000) current.current = null;
    const value = current.current;
    ws.send(JSON.stringify({ type: "activity", activity: value?.kind ?? null, conversation_id: value?.conversationId }));
    lastSent.current = Date.now();
  }, []);

  const activity = useCallback((conversationId?: string, kind?: ChatActivity) => {
    const before = current.current;
    current.current = conversationId && kind && !document.hidden ? { conversationId, kind, at: Date.now() } : null;
    if (before?.kind !== current.current?.kind || before?.conversationId !== current.current?.conversationId ||
        Date.now() - lastSent.current > 1000) sendActivity();
  }, [sendActivity]);

  useEffect(() => {
    setState(null);
    current.current = null;
    if (!ready || !userId || !getAccessToken()) return;
    const url = presenceSocketUrl();
    if (!url || typeof WebSocket === "undefined") return;
    let disposed = false;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    let lastMessage = 0;
    let lastHeartbeat = 0;

    function close() {
      clearTimeout(retry);
      confirmed.current = false;
      const ws = socket.current;
      socket.current = null;
      ws?.close();
      setState(null);
    }
    function connect() {
      clearTimeout(retry);
      if (disposed || document.hidden || !navigator.onLine || socket.current) return;
      const token = getAccessToken();
      if (!token) return;
      let ws: WebSocket;
      try { ws = new WebSocket(url!); } catch { return; }
      socket.current = ws;
      lastMessage = Date.now();
      lastHeartbeat = Date.now();
      ws.onopen = () => {
        if (disposed || socket.current !== ws) return;
        ws.send(JSON.stringify({ type: "auth", token }));
      };
      ws.onmessage = event => {
        if (disposed || socket.current !== ws) return;
        try {
          const data = JSON.parse(event.data);
          if (data.type !== "presence" || !data.peers || !data.activities) return;
          lastMessage = Date.now();
          attempts = 0;
          const first = !confirmed.current;
          confirmed.current = true;
          setState({ id: userId!, data: { peers: data.peers, activities: data.activities } });
          if (first && current.current) sendActivity();
        } catch { /* Invalid status frames never affect chat. */ }
      };
      ws.onerror = () => ws.close();
      ws.onclose = event => {
        if (disposed || socket.current !== ws) return;
        confirmed.current = false;
        socket.current = null;
        setState(null);
        if (event.code === 4401 || event.code === 4403) return;
        if (!document.hidden && navigator.onLine) {
          retry = setTimeout(connect, Math.min(30_000, 1000 * 2 ** Math.min(attempts++, 5)) + Math.random() * 500);
        }
      };
    }
    function visibility() {
      if (document.hidden || !navigator.onLine) {
        current.current = null;
        close();
      } else {
        attempts = 0;
        connect();
      }
    }
    const tick = setInterval(() => {
      const ws = socket.current;
      if (!ws) return;
      const now = Date.now();
      if (now - lastMessage > 35_000) { ws.close(); return; }
      if (ws.readyState !== WebSocket.OPEN || !confirmed.current) return;
      if (now - lastHeartbeat > 14_000) {
        ws.send(JSON.stringify({ type: "heartbeat" }));
        lastHeartbeat = now;
      }
      if (current.current) sendActivity();
    }, 2000);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("online", visibility);
    window.addEventListener("offline", visibility);
    window.addEventListener("pagehide", close);
    window.addEventListener("pageshow", visibility);
    connect();
    return () => {
      disposed = true;
      close();
      current.current = null;
      clearInterval(tick);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("online", visibility);
      window.removeEventListener("offline", visibility);
      window.removeEventListener("pagehide", close);
      window.removeEventListener("pageshow", visibility);
    };
  }, [ready, userId, sendActivity]);

  const data = ready && state?.id === userId ? state.data : EMPTY;
  return <PresenceContext.Provider value={{ ...data, activity }}>{children}</PresenceContext.Provider>;
}

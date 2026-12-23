/**
 * Browser WebSocket client for Fanecto live updates.
 *
 * Connects to `wss://<api>/api/v1/ws?token=...`, answers heartbeats, pings on
 * an interval, and reconnects with exponential backoff. Close code 4401 means
 * the token is missing or invalid — do not retry until a fresh token appears.
 */

import { apiBaseUrl } from "../../api/config.ts";
import { getAccessToken } from "../../api/session.ts";
import {
  liveUpdatesSocketUrl,
  parseLiveEvent,
  type LiveEvent,
} from "../../api/services/realtime.ts";

export const LIVE_AUTH_CLOSE_CODE = 4401;
export const LIVE_PING_INTERVAL_MS = 20_000;
export const LIVE_RECONNECT_BASE_MS = 1_000;
export const LIVE_RECONNECT_MAX_MS = 30_000;

export type LiveSocketLike = {
  readyState: number;
  send: (data: string) => void;
  close: (code?: number, reason?: string) => void;
  onopen: ((event?: unknown) => void) | null;
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: ((event: { code: number }) => void) | null;
  onerror: ((event?: unknown) => void) | null;
};

export type LiveSocketFactory = (url: string) => LiveSocketLike;

export interface LiveUpdatesClientOptions {
  getToken?: () => string | null;
  getBaseUrl?: () => string;
  onEvent: (event: LiveEvent) => void;
  onStatus?: (status: LiveConnectionStatus) => void;
  socketFactory?: LiveSocketFactory;
  pingIntervalMs?: number;
  reconnectBaseMs?: number;
  reconnectMaxMs?: number;
}

export type LiveConnectionStatus = "idle" | "connecting" | "open" | "closed" | "auth_failed";

const OPEN = 1;

function defaultSocketFactory(url: string): LiveSocketLike {
  return new WebSocket(url) as unknown as LiveSocketLike;
}

function browserHidden(): boolean {
  return typeof document !== "undefined" && document.visibilityState === "hidden";
}

function browserOnline(): boolean {
  return typeof navigator === "undefined" || navigator.onLine !== false;
}

export function createLiveUpdatesClient(options: LiveUpdatesClientOptions) {
  const getToken = options.getToken ?? getAccessToken;
  const getBaseUrl = options.getBaseUrl ?? apiBaseUrl;
  const socketFactory = options.socketFactory ?? defaultSocketFactory;
  const pingIntervalMs = options.pingIntervalMs ?? LIVE_PING_INTERVAL_MS;
  const reconnectBaseMs = options.reconnectBaseMs ?? LIVE_RECONNECT_BASE_MS;
  const reconnectMaxMs = options.reconnectMaxMs ?? LIVE_RECONNECT_MAX_MS;

  let disposed = false;
  let socket: LiveSocketLike | null = null;
  let pingTimer: ReturnType<typeof setInterval> | undefined;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  let attempts = 0;
  let authFailed = false;
  let lastToken: string | null = null;
  let status: LiveConnectionStatus = "idle";

  const setStatus = (next: LiveConnectionStatus) => {
    status = next;
    options.onStatus?.(next);
  };

  const clearPing = () => {
    if (pingTimer) clearInterval(pingTimer);
    pingTimer = undefined;
  };

  const clearReconnect = () => {
    if (reconnectTimer) clearTimeout(reconnectTimer);
    reconnectTimer = undefined;
  };

  const detach = (ws: LiveSocketLike | null) => {
    if (!ws) return;
    ws.onopen = null;
    ws.onmessage = null;
    ws.onclose = null;
    ws.onerror = null;
  };

  const closeSocket = () => {
    clearPing();
    const ws = socket;
    socket = null;
    if (!ws) return;
    detach(ws);
    try {
      ws.close();
    } catch {
      /* already closed */
    }
  };

  const scheduleReconnect = () => {
    if (disposed || authFailed) return;
    if (browserHidden() || !browserOnline()) return;
    clearReconnect();
    const delay = Math.min(reconnectMaxMs, reconnectBaseMs * 2 ** Math.min(attempts, 5));
    attempts += 1;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = undefined;
      connect();
    }, delay);
  };

  const sendPing = () => {
    if (!socket || socket.readyState !== OPEN) return;
    try {
      socket.send(JSON.stringify({ type: "ping" }));
    } catch {
      /* socket dropped between checks */
    }
  };

  function connect() {
    if (disposed || authFailed) return;
    if (socket) return;
    if (browserHidden() || !browserOnline()) return;
    const token = getToken();
    const url = liveUpdatesSocketUrl(token, getBaseUrl());
    if (!url || !token) {
      setStatus("idle");
      return;
    }
    lastToken = token;
    setStatus("connecting");
    let ws: LiveSocketLike;
    try {
      ws = socketFactory(url);
    } catch {
      setStatus("closed");
      scheduleReconnect();
      return;
    }
    socket = ws;
    ws.onopen = () => {
      if (disposed || socket !== ws) return;
      attempts = 0;
      setStatus("open");
      clearPing();
      pingTimer = setInterval(sendPing, pingIntervalMs);
    };
    ws.onmessage = (event) => {
      if (disposed || socket !== ws) return;
      const parsed = parseLiveEvent(event.data);
      if (!parsed) return;
      if (parsed.type === "heartbeat" || parsed.type === "pong" || parsed.type === "connected") {
        return;
      }
      options.onEvent(parsed);
    };
    ws.onerror = () => {
      try {
        ws.close();
      } catch {
        /* ignore */
      }
    };
    ws.onclose = (event) => {
      if (socket === ws) socket = null;
      clearPing();
      detach(ws);
      if (disposed) return;
      if (event.code === LIVE_AUTH_CLOSE_CODE) {
        authFailed = true;
        setStatus("auth_failed");
        return;
      }
      setStatus("closed");
      scheduleReconnect();
    };
  }

  function start() {
    disposed = false;
    const token = getToken();
    if (authFailed && token && token !== lastToken) {
      authFailed = false;
      attempts = 0;
    }
    connect();
  }

  function stop() {
    disposed = true;
    clearReconnect();
    closeSocket();
    setStatus("idle");
  }

  function reconnectNow() {
    if (disposed) return;
    const token = getToken();
    if (authFailed) {
      if (!token || token === lastToken) return;
      authFailed = false;
    }
    attempts = 0;
    clearReconnect();
    closeSocket();
    connect();
  }

  function handleVisibilityOrNetwork() {
    if (disposed) return;
    if (browserHidden() || !browserOnline()) {
      clearReconnect();
      closeSocket();
      if (!authFailed) setStatus("closed");
      return;
    }
    reconnectNow();
  }

  return {
    start,
    stop,
    reconnectNow,
    handleVisibilityOrNetwork,
    getStatus: () => status,
    isAuthFailed: () => authFailed,
    /** Test seam: current socket, if any. */
    getSocket: () => socket,
  };
}

export type LiveUpdatesClient = ReturnType<typeof createLiveUpdatesClient>;

let shared: LiveUpdatesClient | null = null;
let sharedConnected = false;

export function isLiveUpdatesConnected(): boolean {
  return sharedConnected;
}

export function setLiveUpdatesConnected(value: boolean) {
  sharedConnected = value;
}

export function getSharedLiveUpdatesClient(): LiveUpdatesClient | null {
  return shared;
}

export function setSharedLiveUpdatesClient(client: LiveUpdatesClient | null) {
  shared = client;
  if (!client) sharedConnected = false;
}

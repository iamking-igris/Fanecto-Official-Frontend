/* Fanecto Web Push service worker. No response or account data is cached. */
const BINDING_CACHE = "fanecto-push-binding-v1";
const BINDING_URL = new URL("/__fanecto_push_binding__", self.location.origin).href;

self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

async function binding() {
  const cache = await caches.open(BINDING_CACHE);
  const response = await cache.match(BINDING_URL);
  return response ? response.text() : null;
}

self.addEventListener("message", (event) => {
  if (event.data?.type !== "FANECTO_PUSH_BINDING") return;
  const id = event.data.id;
  if (id !== null && (typeof id !== "string" || !/^[a-f0-9-]{36}$/i.test(id))) return;
  event.waitUntil((async () => {
    const cache = await caches.open(BINDING_CACHE);
    if (id) await cache.put(BINDING_URL, new Response(id));
    else {
      await cache.delete(BINDING_URL);
      for (const notification of await self.registration.getNotifications()) notification.close();
    }
    event.ports[0]?.postMessage({ ok: true });
  })());
});

function destination(path) {
  try {
    if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return "/";
    const url = new URL(path, self.location.origin);
    return url.origin === self.location.origin ? url.pathname + url.search + url.hash : "/";
  } catch { return "/"; }
}

self.addEventListener("push", (event) => {
  event.waitUntil((async () => {
    let data;
    try { data = event.data?.json(); } catch { return; }
    if (!data || typeof data.subscriptionId !== "string" || await binding() !== data.subscriptionId) return;
    const chat = data.category === "messages" || (typeof data.tag === "string" && data.tag.startsWith("chat-"));
    await self.registration.showNotification(
      typeof data.title === "string" ? data.title.slice(0,120) : "Fanecto",
      {
        body: typeof data.body === "string" ? data.body.slice(0,240) : "You have a new update.",
        icon: "/pwa/icon-192.png",
        badge: "/pwa/badge-128.png",
        tag: typeof data.tag === "string" ? data.tag.slice(0,100) : "fanecto-update",
        ...(chat ? {
          // A chat tag groups the conversation, but every new message re-alerts.
          renotify: true,
          silent: false,
          vibrate: [120, 60, 120],
          actions: [{ action: "reply", title: "Reply" }],
        } : {}),
        data: { path: destination(data.path), subscriptionId: data.subscriptionId },
      },
    );
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    if (!event.notification.data || await binding() !== event.notification.data.subscriptionId) return;
    const url = new URL(destination(event.notification.data.path), self.location.origin).href;
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const exact = windows.find(client => client.url === url);
    if (exact) return exact.focus();
    const existing = windows.find(client => new URL(client.url).origin === self.location.origin);
    if (existing) {
      try { const navigated = await existing.navigate(url); return (navigated || existing).focus(); }
      catch { /* directly open the same-origin destination */ }
    }
    return self.clients.openWindow(url);
  })());
});

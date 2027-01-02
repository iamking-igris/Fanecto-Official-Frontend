import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { grokPwaHeadTags, renderWebManifest } from "./grok-pwa-shared.mjs";

test("Fanecto manifest provides actual standard and maskable install icons", () => {
  const config = JSON.parse(readFileSync("src/lib/og/site.json", "utf8"));
  const manifest = JSON.parse(renderWebManifest("fanecto.com", config));
  assert.equal(manifest.name, "Fanecto");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.theme_color, "#F8FAFC");
  assert.equal(manifest.background_color, manifest.theme_color);
  assert.equal(config.color, "A1112B", "brand colour is unchanged");
  const tags = Object.fromEntries(grokPwaHeadTags("Fanecto", config));
  assert.match(tags["theme-color"], /#F8FAFC/);
  assert.match(tags["apple-mobile-web-app-status-bar-style"], /content="default"/);
  assert.match(readFileSync("src/routes/__root.tsx", "utf8"), /viewport-fit=cover/);
  const css = readFileSync("src/styles.css", "utf8");
  const shell = readFileSync("src/components/layout/app-shell.tsx", "utf8");
  assert.match(css, /--app-chrome-surface: var\(--color-ops\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(shell, /pb-\[calc\(0\.35rem\+env\(safe-area-inset-bottom\)\)\]/);
  assert.match(shell, /"#141210" : "#f8fafc"/);
  assert.match(css, /--color-background: #f8fafc;/);
  assert.match(css, /--color-card: #ffffff;/);
  assert.match(css, /--color-foreground: #0f172a;/);
  assert.match(css, /--color-muted-foreground: #475569;/);
  assert.match(css, /--color-border: #e2e8f0;/);
  assert.doesNotMatch(shell, /#fffdf9/i);
  for (const icon of manifest.icons) {
    const png = readFileSync("public" + icon.src);
    const size = Number(icon.sizes.split("x")[0]);
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
  assert.ok(manifest.icons.some(i => i.sizes === "192x192"));
  assert.ok(manifest.icons.some(i => i.sizes === "512x512" && i.purpose === "maskable"));
  assert.equal(readFileSync("public/pwa/badge-128.png").readUInt32BE(16), 128);
});

test("worker only displays the bound device's notifications and opens same-origin paths", async () => {
  const handlers = {}, cache = new Map(), shown = [], opened = [];
  let closed = false;
  const self = {
    location: { origin: "https://fanecto.com" },
    addEventListener: (name, handler) => handlers[name] = handler,
    registration: {
      showNotification: async (title, options) => shown.push({ title, ...options }),
      getNotifications: async () => [{ close() { closed = true; } }],
    },
    clients: { matchAll: async () => [], openWindow: async url => opened.push(url) },
  };
  vm.runInNewContext(readFileSync("public/sw.js","utf8"), {
    self, URL, Response, caches: { open: async () => ({
      match: async key => cache.get(key)?.clone(),
      put: async (key,value) => cache.set(key,value.clone()),
      delete: async key => cache.delete(key),
    }) },
  });
  const dispatch = async (name, data) => {
    let result;
    handlers[name]({ ...data, waitUntil: value => result = value });
    await result;
  };
  const id = "12345678-1234-1234-1234-123456789abc";
  const bind = async value => {
    let ack = false;
    await dispatch("message", { data: { type: "FANECTO_PUSH_BINDING", id: value }, ports: [{ postMessage: value => { ack = value.ok; } }] });
    assert.equal(ack, true);
  };
  const send = (subscriptionId, path, extra = {}) => dispatch("push", { data: { json: () => ({ subscriptionId, path, title: "Fanecto", body: "Update", ...extra }) } });
  await bind(id);
  await send("foreign", "/messages");
  assert.equal(shown.length, 0);
  await send(id, "/messages?c=abc", { category: "messages", tag: "chat-abc", title: "Michael", body: "Hello!" });
  assert.equal(shown[0].title, "Michael");
  assert.equal(shown[0].body, "Hello!");
  assert.equal(shown[0].renotify, true);
  assert.equal(shown[0].silent, false);
  assert.equal(shown[0].actions[0].action, "reply");
  assert.equal(shown[0].icon, "/pwa/icon-192.png");
  assert.equal(shown[0].badge, "/pwa/badge-128.png");
  await dispatch("notificationclick", { action: "reply", notification: { data: shown[0].data, close() {} } });
  assert.deepEqual(opened, ["https://fanecto.com/messages?c=abc"]);
  await send(id, "//evil.test");
  assert.equal(shown[1].data.path, "/");
  assert.equal(shown[1].actions, undefined);
  assert.equal(shown[1].renotify, undefined);
  await bind(null);
  assert.equal(closed, true);
  await send(id, "/payments");
  assert.equal(shown.length, 2);
  await dispatch("notificationclick", { notification: { data: shown[0].data, close() {} } });
  assert.equal(opened.length, 1);
});

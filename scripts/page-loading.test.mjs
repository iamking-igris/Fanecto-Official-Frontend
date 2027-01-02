import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { resolvePageSkeleton } from "../src/lib/fanecto/page-loading.ts";

test("every renderable file route has a matching layout, including dynamic routes", () => {
  const dir = new URL("../src/routes/", import.meta.url);
  for (const file of readdirSync(dir, { recursive: true })) {
    if (!file.endsWith(".tsx") || file === "__root.tsx") continue;
    const source = readFileSync(new URL(file, dir), "utf8");
    const route = source.match(/createFileRoute\(["']([^"']+)["']\)/)?.[1];
    assert.ok(route, file);
    const actual = route.replace(/\$\w+/g, "sample-id");
    assert.notEqual(resolvePageSkeleton(actual).layout, "unknown", actual);
  }
});

test("exact creation routes take priority over dynamic details", () => {
  assert.equal(resolvePageSkeleton("/landlord/properties/new").layout, "wizard");
  assert.equal(resolvePageSkeleton("/roommates/new").layout, "wizard");
  assert.equal(resolvePageSkeleton("/agent/agreements/abc/").layout, "agreement");
  assert.equal(resolvePageSkeleton("/properties/abc").layout, "property");
});

test("public, authenticated and auth frames are distinct", () => {
  assert.equal(resolvePageSkeleton("/about", "admin").frame, "public");
  assert.equal(resolvePageSkeleton("/properties").frame, "public");
  assert.equal(resolvePageSkeleton("/properties", "student").frame, "workspace");
  assert.equal(resolvePageSkeleton("/profile").role, "student");
  assert.equal(resolvePageSkeleton("/agent/leads").role, "agent");
  assert.equal(resolvePageSkeleton("/admin/backups").role, "admin");
  assert.equal(resolvePageSkeleton("/settings/notifications", "landlord").role, "landlord");
  assert.equal(resolvePageSkeleton("/login").frame, "auth");
  assert.equal(resolvePageSkeleton("/register").layout, "register");
});

test("router and session gates use page skeleton rather than a generic row list", () => {
  const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
  assert.match(read("src/router.tsx"), /defaultPendingComponent: PageSkeleton/);
  assert.match(read("src/components/layout/role-gate.tsx"), /return <PageSkeleton/);
  assert.match(read("src/components/fanecto/page-loading.tsx"), /LoadingInsideShell/);
  assert.match(read("src/components/ui/skeleton.tsx"), /motion-safe:animate-pulse/);
});

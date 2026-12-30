import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  canConfirmDelete,
  lastAdminGuard,
  moderationGuard,
  passwordStrength,
  selfActionGuard,
} from "./admin-guards.ts";
import {
  csvEscape,
  deltaTone,
  formatAdminDelta,
  formatAdminMoney,
  formatAdminPercent,
  toCsv,
} from "./admin-format.ts";
import {
  activityHref,
  adminMessagesHref,
  adminUserHref,
  attentionHref,
  resolveAdminHref,
} from "./admin-links.ts";
import {
  mapAdminAnalytics,
  mapAdminOverview,
  mapAdminRevenue,
  mapAdminSupportList,
  mapAdminUserProfile,
  periodChange,
} from "./admin-metrics.ts";

describe("admin overview mapper", () => {
  it("maps the contract payload", () => {
    const row = mapAdminOverview({
      range: "30d",
      kpis: {
        users: { value: 18, delta: 3, delta_pct: 20, spark: [0, 1, 0, 2] },
        total_sales: { value: 7908840, delta: 0, delta_pct: 0, spark: [] },
        net_profit: { value: 382240 },
      },
      needs_attention: [
        {
          key: "identity_pending",
          label: "Identity checks pending",
          count: 6,
          href: "/admin/verification",
          severity: "warning",
        },
      ],
      recent_activity: [
        {
          id: "a1",
          kind: "signup",
          title: "Ada Okoro joined as Student",
          href: "/admin/users/u1",
          created_at: "2026-12-01T00:00:00Z",
        },
      ],
    });
    assert.equal(row.kpis.users.value, 18);
    assert.deepEqual(row.kpis.users.spark, [0, 1, 0, 2]);
    assert.equal(row.kpis.properties.value, 0);
    assert.equal(row.kpis.totalSales.value, 7908840);
    assert.equal(row.needsAttention[0]?.href, "/admin/verification");
    assert.equal(row.recentActivity[0]?.href, "/admin/users/u1");
  });

  it("never throws on missing fields", () => {
    const row = mapAdminOverview(null);
    assert.equal(row.range, "30d");
    assert.equal(row.kpis.users.value, 0);
    assert.deepEqual(row.needsAttention, []);
    assert.deepEqual(row.recentActivity, []);
  });
});

describe("admin analytics mapper", () => {
  it("maps timeseries and breakdowns", () => {
    const row = mapAdminAnalytics({
      range: "7d",
      buckets: "day",
      totals: { users: 18, new_users: 3 },
      timeseries: [{ date: "2026-12-01", signups: 1, messages: 10 }],
      breakdowns: { roles: { student: 7 }, payments_by_kind: { rental: 20 } },
      top_areas: [{ area: "Yaba", listings: 4, inspections: 3 }],
      funnel: { signups: 18, verified: 1, inspections_booked: 12, rentals_paid: 20 },
    });
    assert.equal(row.totals.newUsers, 3);
    assert.equal(row.timeseries[0]?.listings, 0);
    assert.equal(row.breakdowns.roles.student, 7);
    assert.equal(row.funnel.inspectionsBooked, 12);
  });

  it("fills empty analytics", () => {
    const row = mapAdminAnalytics({});
    assert.equal(row.buckets, "day");
    assert.deepEqual(row.timeseries, []);
    assert.equal(row.funnel.signups, 0);
  });
});

describe("admin revenue mapper", () => {
  it("maps summary, previous period and transactions", () => {
    const row = mapAdminRevenue({
      range: "30d",
      include_test: true,
      test_providers: ["mock", "paystack_test"],
      summary: {
        total_sales: 7908840,
        platform_fees: 386240,
        net_profit: 382240,
        take_rate_pct: 4.88,
      },
      previous: { total_sales: 0, platform_fees: 0, net_profit: 0 },
      recent_transactions: [
        {
          id: "p1",
          title: "₦150,000 rent from Ada O.",
          amount: 150000,
          fee: 7500,
          payer: { id: "u1", name: "Ada Okoro", role: "student" },
          is_test: true,
        },
      ],
    });
    assert.equal(row.summary.netProfit, 382240);
    assert.equal(row.summary.refundsTotal, 0);
    assert.equal(row.includeTest, true);
    assert.equal(row.recentTransactions[0]?.payer?.id, "u1");
  });

  it("defaults include_test to true when omitted", () => {
    const row = mapAdminRevenue({});
    assert.equal(row.includeTest, true);
    assert.equal(row.summary.totalSales, 0);
    assert.deepEqual(row.recentTransactions, []);
  });
});

describe("admin user profile mapper", () => {
  it("maps nested collections and missing stats", () => {
    const row = mapAdminUserProfile({
      user: { id: "u1", name: "Ada", email: "ada@example.com", role: "student" },
      listings: [{ id: "l1", title: "Yaba flat" }],
      support_tickets: [{ id: "t1", subject: "Help", conversation_id: "c1" }],
    });
    assert.equal(row.user.accountStatus, "active");
    assert.equal(row.stats.listings, 0);
    assert.equal(row.listings[0]?.status, "");
    assert.equal(row.supportTickets[0]?.conversationId, "c1");
    assert.equal(row.adminConversationId, null);
  });

  it("survives a completely empty payload", () => {
    const row = mapAdminUserProfile(undefined);
    assert.equal(row.user.name, "Unknown user");
    assert.deepEqual(row.audit, []);
  });
});

describe("admin support list mapper", () => {
  it("accepts either a bare array or a paged object", () => {
    assert.equal(mapAdminSupportList([{ id: "t1", subject: "Hi" }]).total, 1);
    assert.equal(mapAdminSupportList({ items: [{ id: "t2" }], total: 9 }).total, 9);
    assert.equal(mapAdminSupportList(null).items.length, 0);
  });
});

describe("money, percent and delta formatting", () => {
  it("formats naira, percents and deltas", () => {
    assert.equal(formatAdminMoney(150000), "₦150,000");
    assert.equal(formatAdminMoney(undefined), "₦0");
    assert.equal(formatAdminPercent(4.88, 2), "4.88%");
    assert.equal(formatAdminDelta(3, 20), "+3 · +20%");
    assert.equal(formatAdminDelta(0, 0), "No change");
    assert.equal(deltaTone(-2, -4), "down");
    assert.equal(deltaTone(0, 0), "flat");
  });

  it("computes change versus the previous period", () => {
    assert.deepEqual(periodChange(120, 100), { delta: 20, deltaPct: 20 });
    assert.deepEqual(periodChange(0, 0), { delta: 0, deltaPct: 0 });
  });
});

describe("CSV export", () => {
  it("escapes commas and quotes", () => {
    assert.equal(csvEscape('Ada, "O."'), '"Ada, ""O."""');
    const csv = toCsv(
      [{ name: "Ada Okoro", amount: 150000 }],
      [
        { key: "name", header: "Name" },
        { key: "amount", header: "Amount" },
      ],
    );
    assert.equal(csv, "Name,Amount\nAda Okoro,150000");
  });
});

describe("delete confirmation and self-action guards", () => {
  it("requires the user's email before a hard delete", () => {
    assert.equal(canConfirmDelete("Ada@Example.com", "ada@example.com"), true);
    assert.equal(canConfirmDelete("wrong@example.com", "ada@example.com"), false);
    assert.equal(canConfirmDelete("", "ada@example.com"), false);
  });

  it("blocks self suspend, ban and delete, and last-admin removal", () => {
    assert.equal(
      selfActionGuard({ actorId: "a1", targetId: "a1", action: "ban" }).allowed,
      false,
    );
    assert.equal(
      selfActionGuard({ actorId: "a1", targetId: "u2", action: "ban" }).allowed,
      true,
    );
    assert.equal(
      lastAdminGuard({ targetRole: "admin", adminCount: 1, action: "revoke" }).allowed,
      false,
    );
    assert.equal(
      moderationGuard({
        actorId: "a1",
        targetId: "a1",
        targetRole: "admin",
        adminCount: 2,
        action: "delete",
      }).allowed,
      false,
    );
  });

  it("scores admin passwords", () => {
    assert.equal(passwordStrength("short").ok, false);
    assert.equal(passwordStrength("longenough").ok, true);
    assert.equal(passwordStrength("LongerPass1!").label, "Strong");
  });
});

describe("person chip and attention links", () => {
  it("builds profile and inbox hrefs", () => {
    assert.equal(adminUserHref("u1"), "/admin/users/u1");
    assert.equal(adminUserHref(""), null);
    assert.equal(adminMessagesHref("c1"), "/admin/communications?id=c1");
    assert.equal(adminMessagesHref(), "/admin/communications");
    assert.equal(resolveAdminHref("/admin/messages?c=c1"), "/admin/communications?id=c1");
    assert.equal(resolveAdminHref("/admin/inbox"), "/admin/communications");
  });

  it("keeps known admin routes and remaps attention keys", () => {
    assert.equal(resolveAdminHref("/admin/refunds"), "/admin/refunds");
    assert.equal(attentionHref("support_open", "/nope"), "/admin/support");
    assert.equal(attentionHref("disputes_open", "/admin/reports"), "/admin/disputes");
    assert.equal(attentionHref("reports_open", ""), "/admin/disputes");
    assert.equal(resolveAdminHref("/admin/properties?id=p1"), "/admin/properties?id=p1");
    assert.equal(activityHref("signup", "/admin/users/u9"), "/admin/users/u9");
    assert.equal(resolveAdminHref("/admin/does-not-exist"), null);
  });
});

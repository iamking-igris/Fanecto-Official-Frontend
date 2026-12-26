import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { BadgeSummary } from "../../api/services/realtime.ts";
import {
  moreMenuBadgeCount,
  navBadgeCount,
  navBadgeLabel,
} from "./nav-badges.ts";

const badges: BadgeSummary = {
  unread_messages: 2,
  unread_notifications: 1,
  pending_agreements: 3,
  pending_inspections: 4,
  disputes_open: 0,
};

function pill(count: number, label: string) {
  if (count <= 0) return "";
  return `<span class="absolute right-0 top-0 size-2 rounded-full bg-primary ring-2 ring-card" aria-label="${label}" data-badge-count="${count}"></span>`;
}

describe("navbar badge counts", () => {
  it("shows pending agreements for landlord and agent, and inspections for inspector", () => {
    assert.equal(navBadgeCount("/landlord/agreements", "landlord", badges), 3);
    assert.equal(navBadgeCount("/agent/agreements", "agent", badges), 3);
    assert.equal(navBadgeCount("/inspector/inspections", "inspector", badges), 4);
    assert.equal(navBadgeCount("/landlord/inspections", "landlord", badges), 4);
    assert.equal(navBadgeCount("/agent/inspections", "agent", badges), 4);
    assert.equal(navBadgeCount("/inspections", "student", badges), 4);
    assert.equal(navBadgeCount("/landlord/messages", "landlord", badges), 2);
    assert.equal(navBadgeCount("/agent/agreements", "inspector", badges), 0);
  });

  it("excludes read-only admin sections and clears resolved queues including More", () => {
    const active = { ...badges, disputes_open: 1, identity_pending: 2, support_open: 1 };
    assert.equal(navBadgeCount("/admin/inspections", "admin", active), 0);
    assert.equal(navBadgeCount("/admin/agreements", "admin", active), 0);
    assert.equal(navBadgeCount("/admin/disputes", "admin", active), 1);
    assert.equal(navBadgeCount("/admin/verification", "admin", active), 2);
    assert.equal(navBadgeCount("/admin/support", "admin", active), 1);
    const more = [ { to: "/admin/inspections" }, { to: "/admin/agreements" }, { to: "/admin/disputes" } ];
    assert.equal(moreMenuBadgeCount(more, "admin", active), 1);
    assert.equal(moreMenuBadgeCount(more, "admin", badges), 0);
    assert.equal(navBadgeCount("/admin/analytics", "admin", active), 0);
    assert.equal(navBadgeCount("/admin/disputes", "admin", badges), 0);
    assert.equal(navBadgeCount("/admin/verification", "admin", badges), 0);
    assert.equal(navBadgeCount("/admin/support", "admin", badges), 0);
  });

  it("renders the same compact pill markup used on Inbox / Messages", () => {
    const landlordAgreements = navBadgeCount("/landlord/agreements", "landlord", badges);
    const html = pill(
      landlordAgreements,
      navBadgeLabel("/landlord/agreements", landlordAgreements),
    );
    assert.match(html, /data-badge-count="3"/);
    assert.match(html, /3 pending agreements/);
    assert.match(html, /rounded-full bg-primary/);

    const inspectorJobs = navBadgeCount("/inspector/inspections", "inspector", badges);
    const jobsHtml = pill(inspectorJobs, navBadgeLabel("/inspector/inspections", inspectorJobs));
    assert.match(jobsHtml, /data-badge-count="4"/);
    assert.match(jobsHtml, /4 pending inspections/);
  });

  it("puts an indicator on the mobile More button when a nested item has a pending badge", () => {
    const landlordMore = [
      { to: "/landlord/inspections" },
      { to: "/landlord/agreements" },
      { to: "/landlord/agents" },
    ];
    const agentMore = [
      { to: "/agent/inspections" },
      { to: "/agent/agreements" },
    ];
    const inspectorMore = [
      { to: "/inspector/availability" },
      { to: "/inspector/payouts" },
    ];
    assert.equal(moreMenuBadgeCount(landlordMore, "landlord", badges), 7);
    assert.equal(moreMenuBadgeCount(agentMore, "agent", badges), 7);
    assert.equal(moreMenuBadgeCount(inspectorMore, "inspector", badges), 0);

    const moreHtml = pill(
      moreMenuBadgeCount(landlordMore, "landlord", badges),
      "7 pending items in More",
    );
    assert.match(moreHtml, /data-badge-count="7"/);
    assert.equal(
      pill(moreMenuBadgeCount(inspectorMore, "inspector", { ...badges, pending_inspections: 0, pending_agreements: 0 }), "none"),
      "",
    );
  });
});

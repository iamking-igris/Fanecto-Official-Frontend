/**
 * Defensive mappers for the admin overview, analytics, revenue and user-profile
 * contracts. Missing fields become empty values or 0 — never throw.
 */

import { asFiniteNumber, parseAdminRange, type AdminRange } from "./admin-format.ts";
import { activityHref, attentionHref } from "./admin-links.ts";

export type { AdminRange };

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asText(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return fallback;
}

function asNullableText(value: unknown): string | null {
  const text = asText(value);
  return text ? text : null;
}

function asBool(value: unknown): boolean {
  return value === true || value === 1 || value === "true" || value === "1";
}

function asList(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asCountMap(value: unknown): Record<string, number> {
  const row = asRecord(value);
  const out: Record<string, number> = {};
  for (const [key, raw] of Object.entries(row)) {
    out[key] = asFiniteNumber(raw, 0);
  }
  return out;
}

function asSpark(value: unknown): number[] {
  return asList(value).map((item) => asFiniteNumber(item, 0));
}

export type AdminKpi = {
  value: number;
  delta: number;
  deltaPct: number;
  spark: number[];
};

export function mapAdminKpi(value: unknown): AdminKpi {
  const row = asRecord(value);
  if (!Object.keys(row).length && (typeof value === "number" || typeof value === "string")) {
    return { value: asFiniteNumber(value, 0), delta: 0, deltaPct: 0, spark: [] };
  }
  return {
    value: asFiniteNumber(row.value, 0),
    delta: asFiniteNumber(row.delta, 0),
    deltaPct: asFiniteNumber(row.delta_pct ?? row.deltaPct, 0),
    spark: asSpark(row.spark),
  };
}

export type AdminAttentionItem = {
  key: string;
  label: string;
  count: number;
  href: string;
  severity: "info" | "warning" | "danger";
};

export type AdminActivityItem = {
  id: string;
  kind: string;
  title: string;
  subtitle: string;
  href: string | null;
  createdAt: string;
};

export type AdminOverview = {
  range: AdminRange;
  kpis: {
    users: AdminKpi;
    properties: AdminKpi;
    inspections: AdminKpi;
    transactions: AdminKpi;
    totalSales: AdminKpi;
    netProfit: AdminKpi;
  };
  needsAttention: AdminAttentionItem[];
  recentActivity: AdminActivityItem[];
};

function mapSeverity(value: unknown): AdminAttentionItem["severity"] {
  const raw = asText(value).toLowerCase();
  if (raw === "danger" || raw === "warning" || raw === "info") return raw;
  return "info";
}

export function mapAdminOverview(raw: unknown): AdminOverview {
  const row = asRecord(raw);
  const kpis = asRecord(row.kpis);
  return {
    range: parseAdminRange(row.range),
    kpis: {
      users: mapAdminKpi(kpis.users),
      properties: mapAdminKpi(kpis.properties),
      inspections: mapAdminKpi(kpis.inspections),
      transactions: mapAdminKpi(kpis.transactions),
      totalSales: mapAdminKpi(kpis.total_sales ?? kpis.totalSales),
      netProfit: mapAdminKpi(kpis.net_profit ?? kpis.netProfit),
    },
    needsAttention: asList(row.needs_attention ?? row.needsAttention).map((item, index) => {
      const entry = asRecord(item);
      const key = asText(entry.key) || `attention-${index}`;
      return {
        key,
        label: asText(entry.label) || "Needs attention",
        count: asFiniteNumber(entry.count, 0),
        href: attentionHref(key, entry.href),
        severity: mapSeverity(entry.severity),
      };
    }),
    recentActivity: asList(row.recent_activity ?? row.recentActivity).map((item, index) => {
      const entry = asRecord(item);
      const kind = asText(entry.kind) || "audit";
      return {
        id: asText(entry.id) || `activity-${index}`,
        kind,
        title: asText(entry.title) || "Activity",
        subtitle: asText(entry.subtitle),
        href: activityHref(kind, entry.href),
        createdAt: asText(entry.created_at ?? entry.createdAt),
      };
    }),
  };
}

export type AdminAnalyticsPoint = {
  date: string;
  signups: number;
  listings: number;
  inspections: number;
  payments: number;
  messages: number;
};

export type AdminAnalytics = {
  range: AdminRange;
  buckets: "day" | "week" | "month";
  totals: {
    users: number;
    newUsers: number;
    properties: number;
    publishedProperties: number;
    inspections: number;
    completedInspections: number;
    transactions: number;
    conversations: number;
    messages: number;
  };
  timeseries: AdminAnalyticsPoint[];
  breakdowns: {
    roles: Record<string, number>;
    verification: Record<string, number>;
    fanectoVerified: Record<string, number>;
    listings: Record<string, number>;
    inspections: Record<string, number>;
    paymentsByKind: Record<string, number>;
  };
  topAreas: Array<{ area: string; listings: number; inspections: number }>;
  funnel: {
    signups: number;
    verified: number;
    inspectionsBooked: number;
    rentalsPaid: number;
  };
};

function mapBuckets(value: unknown): AdminAnalytics["buckets"] {
  const raw = asText(value);
  if (raw === "week" || raw === "month" || raw === "day") return raw;
  return "day";
}

export function mapAdminAnalytics(raw: unknown): AdminAnalytics {
  const row = asRecord(raw);
  const totals = asRecord(row.totals);
  const breakdowns = asRecord(row.breakdowns);
  const funnel = asRecord(row.funnel);
  return {
    range: parseAdminRange(row.range),
    buckets: mapBuckets(row.buckets),
    totals: {
      users: asFiniteNumber(totals.users, 0),
      newUsers: asFiniteNumber(totals.new_users ?? totals.newUsers, 0),
      properties: asFiniteNumber(totals.properties, 0),
      publishedProperties: asFiniteNumber(
        totals.published_properties ?? totals.publishedProperties,
        0,
      ),
      inspections: asFiniteNumber(totals.inspections, 0),
      completedInspections: asFiniteNumber(
        totals.completed_inspections ?? totals.completedInspections,
        0,
      ),
      transactions: asFiniteNumber(totals.transactions, 0),
      conversations: asFiniteNumber(totals.conversations, 0),
      messages: asFiniteNumber(totals.messages, 0),
    },
    timeseries: asList(row.timeseries).map((item) => {
      const point = asRecord(item);
      return {
        date: asText(point.date),
        signups: asFiniteNumber(point.signups, 0),
        listings: asFiniteNumber(point.listings, 0),
        inspections: asFiniteNumber(point.inspections, 0),
        payments: asFiniteNumber(point.payments, 0),
        messages: asFiniteNumber(point.messages, 0),
      };
    }),
    breakdowns: {
      roles: asCountMap(breakdowns.roles),
      verification: asCountMap(breakdowns.verification),
      fanectoVerified: asCountMap(breakdowns.fanecto_verified ?? breakdowns.fanectoVerified),
      listings: asCountMap(breakdowns.listings),
      inspections: asCountMap(breakdowns.inspections),
      paymentsByKind: asCountMap(breakdowns.payments_by_kind ?? breakdowns.paymentsByKind),
    },
    topAreas: asList(row.top_areas ?? row.topAreas).map((item) => {
      const area = asRecord(item);
      return {
        area: asText(area.area) || "Unknown area",
        listings: asFiniteNumber(area.listings, 0),
        inspections: asFiniteNumber(area.inspections, 0),
      };
    }),
    funnel: {
      signups: asFiniteNumber(funnel.signups, 0),
      verified: asFiniteNumber(funnel.verified, 0),
      inspectionsBooked: asFiniteNumber(
        funnel.inspections_booked ?? funnel.inspectionsBooked,
        0,
      ),
      rentalsPaid: asFiniteNumber(funnel.rentals_paid ?? funnel.rentalsPaid, 0),
    },
  };
}

export type AdminPersonRef = {
  id: string;
  name: string;
  role: string | null;
};

export type AdminRevenueTxn = {
  id: string;
  title: string;
  amount: number;
  fee: number;
  kind: string;
  status: string;
  provider: string;
  isTest: boolean;
  payer: AdminPersonRef | null;
  property: { id: string; title: string } | null;
  createdAt: string;
};

export type AdminRevenue = {
  range: AdminRange;
  includeTest: boolean;
  currency: string;
  testProviders: string[];
  summary: {
    totalSales: number;
    platformFees: number;
    refundsTotal: number;
    refundedFees: number;
    netProfit: number;
    payoutsPaid: number;
    payoutsPending: number;
    transactions: number;
    averageOrderValue: number;
    takeRatePct: number;
  };
  previous: {
    totalSales: number;
    platformFees: number;
    netProfit: number;
  };
  timeseries: Array<{
    date: string;
    sales: number;
    fees: number;
    refunds: number;
    netProfit: number;
  }>;
  byKind: Array<{ kind: string; label: string; sales: number; fees: number; count: number }>;
  byStatus: Array<{ status: string; label: string; amount: number; count: number }>;
  recentTransactions: AdminRevenueTxn[];
};

function mapPersonRef(value: unknown): AdminPersonRef | null {
  const row = asRecord(value);
  const id = asText(row.id);
  const name = asText(row.name) || asText(row.display_name);
  if (!id && !name) return null;
  return { id, name: name || "Unknown user", role: asNullableText(row.role) };
}

export function mapAdminRevenue(raw: unknown): AdminRevenue {
  const row = asRecord(raw);
  const summary = asRecord(row.summary);
  const previous = asRecord(row.previous);
  return {
    range: parseAdminRange(row.range),
    includeTest: row.include_test == null && row.includeTest == null ? true : asBool(row.include_test ?? row.includeTest),
    currency: asText(row.currency) || "NGN",
    testProviders: asList(row.test_providers ?? row.testProviders)
      .map((item) => asText(item))
      .filter(Boolean),
    summary: {
      totalSales: asFiniteNumber(summary.total_sales ?? summary.totalSales, 0),
      platformFees: asFiniteNumber(summary.platform_fees ?? summary.platformFees, 0),
      refundsTotal: asFiniteNumber(summary.refunds_total ?? summary.refundsTotal, 0),
      refundedFees: asFiniteNumber(summary.refunded_fees ?? summary.refundedFees, 0),
      netProfit: asFiniteNumber(summary.net_profit ?? summary.netProfit, 0),
      payoutsPaid: asFiniteNumber(summary.payouts_paid ?? summary.payoutsPaid, 0),
      payoutsPending: asFiniteNumber(summary.payouts_pending ?? summary.payoutsPending, 0),
      transactions: asFiniteNumber(summary.transactions, 0),
      averageOrderValue: asFiniteNumber(
        summary.average_order_value ?? summary.averageOrderValue,
        0,
      ),
      takeRatePct: asFiniteNumber(summary.take_rate_pct ?? summary.takeRatePct, 0),
    },
    previous: {
      totalSales: asFiniteNumber(previous.total_sales ?? previous.totalSales, 0),
      platformFees: asFiniteNumber(previous.platform_fees ?? previous.platformFees, 0),
      netProfit: asFiniteNumber(previous.net_profit ?? previous.netProfit, 0),
    },
    timeseries: asList(row.timeseries).map((item) => {
      const point = asRecord(item);
      return {
        date: asText(point.date),
        sales: asFiniteNumber(point.sales, 0),
        fees: asFiniteNumber(point.fees, 0),
        refunds: asFiniteNumber(point.refunds, 0),
        netProfit: asFiniteNumber(point.net_profit ?? point.netProfit, 0),
      };
    }),
    byKind: asList(row.by_kind ?? row.byKind).map((item) => {
      const entry = asRecord(item);
      const kind = asText(entry.kind);
      return {
        kind,
        label: asText(entry.label) || kind || "Other",
        sales: asFiniteNumber(entry.sales, 0),
        fees: asFiniteNumber(entry.fees, 0),
        count: asFiniteNumber(entry.count, 0),
      };
    }),
    byStatus: asList(row.by_status ?? row.byStatus).map((item) => {
      const entry = asRecord(item);
      const status = asText(entry.status);
      return {
        status,
        label: asText(entry.label) || status || "Unknown",
        amount: asFiniteNumber(entry.amount, 0),
        count: asFiniteNumber(entry.count, 0),
      };
    }),
    recentTransactions: asList(row.recent_transactions ?? row.recentTransactions).map(
      (item, index) => {
        const entry = asRecord(item);
        const property = asRecord(entry.property);
        return {
          id: asText(entry.id) || `txn-${index}`,
          title: asText(entry.title) || "Payment",
          amount: asFiniteNumber(entry.amount, 0),
          fee: asFiniteNumber(entry.fee, 0),
          kind: asText(entry.kind),
          status: asText(entry.status),
          provider: asText(entry.provider),
          isTest: asBool(entry.is_test ?? entry.isTest),
          payer: mapPersonRef(entry.payer),
          property:
            asText(property.id) || asText(property.title)
              ? { id: asText(property.id), title: asText(property.title) || "Property" }
              : null,
          createdAt: asText(entry.created_at ?? entry.createdAt),
        };
      },
    ),
  };
}

export type AdminProfileUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  avatarUrl: string | null;
  accountStatus: string;
  verificationStatus: string;
  fanectoVerified: boolean;
  serviceAreas: string[];
  createdAt: string;
  lastSeenAt: string | null;
  suspendedUntil: string | null;
  statusReason: string;
};

export type AdminUserProfile = {
  user: AdminProfileUser;
  stats: {
    listings: number;
    inspections: number;
    paymentsMade: number;
    amountPaid: number;
    earnings: number;
    reviewsReceived: number;
    avgRating: number;
    reportsAgainst: number;
    supportTickets: number;
  };
  listings: Array<{ id: string; title: string; status: string; createdAt: string }>;
  inspections: Array<{
    id: string;
    propertyTitle: string;
    status: string;
    scheduledAt: string;
  }>;
  payments: Array<{
    id: string;
    amount: number;
    kind: string;
    status: string;
    createdAt: string;
  }>;
  reviews: Array<{
    id: string;
    rating: number;
    comment: string;
    author: AdminPersonRef | null;
    hidden: boolean;
    createdAt: string;
  }>;
  supportTickets: Array<{
    id: string;
    subject: string;
    category: string;
    status: string;
    createdAt: string;
    conversationId: string | null;
  }>;
  audit: Array<{
    id: string;
    action: string;
    actor: AdminPersonRef | null;
    reason: string;
    createdAt: string;
  }>;
  adminConversationId: string | null;
};

export function mapAdminUserProfile(raw: unknown): AdminUserProfile {
  const row = asRecord(raw);
  const user = asRecord(row.user);
  const stats = asRecord(row.stats);
  return {
    user: {
      id: asText(user.id),
      name: asText(user.name) || asText(user.display_name) || "Unknown user",
      email: asText(user.email),
      phone: asText(user.phone),
      role: asText(user.role) || "seeker",
      avatarUrl: asNullableText(user.avatar_url ?? user.avatarUrl),
      accountStatus: asText(user.account_status ?? user.accountStatus) || "active",
      verificationStatus: asText(user.verification_status ?? user.verificationStatus) || "unverified",
      fanectoVerified: asBool(user.fanecto_verified ?? user.fanectoVerified),
      serviceAreas: asList(user.service_areas ?? user.serviceAreas)
        .map((item) => asText(item))
        .filter(Boolean),
      createdAt: asText(user.created_at ?? user.createdAt),
      lastSeenAt: asNullableText(user.last_seen_at ?? user.lastSeenAt),
      suspendedUntil: asNullableText(user.suspended_until ?? user.suspendedUntil),
      statusReason: asText(user.status_reason ?? user.statusReason),
    },
    stats: {
      listings: asFiniteNumber(stats.listings, 0),
      inspections: asFiniteNumber(stats.inspections, 0),
      paymentsMade: asFiniteNumber(stats.payments_made ?? stats.paymentsMade, 0),
      amountPaid: asFiniteNumber(stats.amount_paid ?? stats.amountPaid, 0),
      earnings: asFiniteNumber(stats.earnings, 0),
      reviewsReceived: asFiniteNumber(stats.reviews_received ?? stats.reviewsReceived, 0),
      avgRating: asFiniteNumber(stats.avg_rating ?? stats.avgRating, 0),
      reportsAgainst: asFiniteNumber(stats.reports_against ?? stats.reportsAgainst, 0),
      supportTickets: asFiniteNumber(stats.support_tickets ?? stats.supportTickets, 0),
    },
    listings: asList(row.listings).map((item, index) => {
      const entry = asRecord(item);
      return {
        id: asText(entry.id) || `listing-${index}`,
        title: asText(entry.title) || "Listing",
        status: asText(entry.status),
        createdAt: asText(entry.created_at ?? entry.createdAt),
      };
    }),
    inspections: asList(row.inspections).map((item, index) => {
      const entry = asRecord(item);
      return {
        id: asText(entry.id) || `inspection-${index}`,
        propertyTitle: asText(entry.property_title ?? entry.propertyTitle) || "Inspection",
        status: asText(entry.status),
        scheduledAt: asText(entry.scheduled_at ?? entry.scheduledAt),
      };
    }),
    payments: asList(row.payments).map((item, index) => {
      const entry = asRecord(item);
      return {
        id: asText(entry.id) || `payment-${index}`,
        amount: asFiniteNumber(entry.amount, 0),
        kind: asText(entry.kind),
        status: asText(entry.status),
        createdAt: asText(entry.created_at ?? entry.createdAt),
      };
    }),
    reviews: asList(row.reviews).map((item, index) => {
      const entry = asRecord(item);
      return {
        id: asText(entry.id) || `review-${index}`,
        rating: asFiniteNumber(entry.rating, 0),
        comment: asText(entry.comment),
        author: mapPersonRef(entry.author),
        hidden: asBool(entry.hidden),
        createdAt: asText(entry.created_at ?? entry.createdAt),
      };
    }),
    supportTickets: asList(row.support_tickets ?? row.supportTickets).map((item, index) => {
      const entry = asRecord(item);
      return {
        id: asText(entry.id) || `ticket-${index}`,
        subject: asText(entry.subject) || "Support ticket",
        category: asText(entry.category),
        status: asText(entry.status) || "submitted",
        createdAt: asText(entry.created_at ?? entry.createdAt),
        conversationId: asNullableText(entry.conversation_id ?? entry.conversationId),
      };
    }),
    audit: asList(row.audit).map((item, index) => {
      const entry = asRecord(item);
      return {
        id: asText(entry.id) || `audit-${index}`,
        action: asText(entry.action) || "Updated",
        actor: mapPersonRef(entry.actor),
        reason: asText(entry.reason),
        createdAt: asText(entry.created_at ?? entry.createdAt),
      };
    }),
    adminConversationId: asNullableText(
      row.admin_conversation_id ?? row.adminConversationId,
    ),
  };
}

export type AdminAccount = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  lastSeenAt: string | null;
  isSelf: boolean;
};

export function mapAdminAccount(raw: unknown): AdminAccount {
  const row = asRecord(raw);
  return {
    id: asText(row.id),
    name: asText(row.name) || asText(row.display_name) || "Admin",
    email: asText(row.email),
    createdAt: asText(row.created_at ?? row.createdAt),
    lastSeenAt: asNullableText(row.last_seen_at ?? row.lastSeenAt),
    isSelf: asBool(row.is_self ?? row.isSelf),
  };
}

export function mapAdminAccounts(raw: unknown): AdminAccount[] {
  if (Array.isArray(raw)) return raw.map(mapAdminAccount).filter((row) => row.id);
  const row = asRecord(raw);
  return asList(row.items ?? row.admins).map(mapAdminAccount).filter((item) => item.id);
}

export type AdminSupportTicket = {
  id: string;
  subject: string;
  category: string;
  description: string;
  status: string;
  createdAt: string;
  conversationId: string | null;
  lastReplyAt: string | null;
  user: AdminPersonRef | null;
};

export function mapAdminSupportTicket(raw: unknown): AdminSupportTicket {
  const row = asRecord(raw);
  const user = mapPersonRef(row.user) ?? mapPersonRef({
    id: row.user_id,
    name: row.user_name ?? row.display_name,
    role: row.user_role,
  });
  return {
    id: asText(row.id),
    subject: asText(row.subject) || "Support ticket",
    category: asText(row.category),
    description: asText(row.description),
    status: asText(row.status) || "submitted",
    createdAt: asText(row.created_at ?? row.createdAt),
    conversationId: asNullableText(row.conversation_id ?? row.conversationId),
    lastReplyAt: asNullableText(row.last_reply_at ?? row.lastReplyAt),
    user,
  };
}

export function mapAdminSupportList(raw: unknown): {
  items: AdminSupportTicket[];
  total: number;
} {
  if (Array.isArray(raw)) {
    const items = raw.map(mapAdminSupportTicket).filter((item) => item.id);
    return { items, total: items.length };
  }
  const row = asRecord(raw);
  const items = asList(row.items ?? row.tickets)
    .map(mapAdminSupportTicket)
    .filter((item) => item.id);
  const total = asFiniteNumber(row.total, items.length);
  return { items, total };
}

export function periodChange(current: number, previous: number): {
  delta: number;
  deltaPct: number;
} {
  const delta = current - previous;
  const deltaPct = previous === 0 ? (current === 0 ? 0 : 100) : (delta / previous) * 100;
  return { delta, deltaPct };
}

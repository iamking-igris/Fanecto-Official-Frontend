/**
 * Admin global search: mapping, grouping, keyboard navigation, recent queries
 * and frontend hrefs. Missing fields become empty values — never throw.
 */

import { ADMIN_ROUTES, resolveAdminHref } from "./admin-links.ts";

export const SEARCH_MIN_CHARS = 2;
export const SEARCH_DEBOUNCE_MS = 250;
export const RECENT_SEARCH_KEY = "fanecto.admin.recent-searches";
export const RECENT_SEARCH_LIMIT = 8;

export const SEARCH_GROUP_ORDER = [
  "user",
  "property",
  "payment",
  "inspection",
  "support",
  "dispute",
  "agreement",
  "conversation",
] as const;

export type SearchGroupType = (typeof SEARCH_GROUP_ORDER)[number] | string;

export type AdminSearchItem = {
  id: string;
  title: string;
  subtitle: string;
  badge: string | null;
  href: string;
  type: string;
};

export type AdminSearchGroup = {
  type: string;
  label: string;
  items: AdminSearchItem[];
};

export type AdminSearchResult = {
  q: string;
  total: number;
  groups: AdminSearchGroup[];
};

const GROUP_LABELS: Record<string, string> = {
  user: "People",
  property: "Listings",
  payment: "Payments",
  inspection: "Inspections",
  support: "Support tickets",
  dispute: "Disputes & reports",
  agreement: "Agreements",
  conversation: "Conversations",
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function asCount(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.trunc(n);
}

/** Build the frontend route for a search hit when the API omits href. */
export function searchResultHref(type: string, id: string): string {
  const safeId = encodeURIComponent(id.trim());
  if (!safeId) return ADMIN_ROUTES.overview;
  switch (type) {
    case "user":
      return `${ADMIN_ROUTES.users}/${safeId}`;
    case "property":
      return `${ADMIN_ROUTES.properties}?id=${safeId}`;
    case "payment":
      return `${ADMIN_ROUTES.payments}?id=${safeId}`;
    case "inspection":
      return `${ADMIN_ROUTES.inspections}?id=${safeId}`;
    case "support":
      return `${ADMIN_ROUTES.support}?ticket=${safeId}`;
    case "dispute":
      return `${ADMIN_ROUTES.disputes}/${safeId}`;
    case "agreement":
      return `${ADMIN_ROUTES.agreements}?id=${safeId}`;
    case "conversation":
      return `${ADMIN_ROUTES.communications}?id=${safeId}`;
    default:
      return ADMIN_ROUTES.overview;
  }
}

function keepHref(href: string, type: string, id: string): string {
  const trimmed = href.trim();
  if (trimmed.startsWith("/admin")) return resolveAdminHref(trimmed) ?? searchResultHref(type, id);
  return searchResultHref(type, id);
}

export function mapAdminSearchItem(raw: unknown, type: string): AdminSearchItem | null {
  const row = asRecord(raw);
  const id = asText(row.id);
  const title = asText(row.title) || asText(row.name) || asText(row.subject);
  if (!id && !title) return null;
  return {
    id,
    title: title || "Untitled",
    subtitle: asText(row.subtitle),
    badge: asText(row.badge) || null,
    href: keepHref(asText(row.href), type, id),
    type,
  };
}

export function mapAdminSearch(raw: unknown): AdminSearchResult {
  const row = asRecord(raw);
  const groupsRaw = Array.isArray(row.groups) ? row.groups : [];
  const groups: AdminSearchGroup[] = [];
  for (const entry of groupsRaw) {
    const group = asRecord(entry);
    const type = asText(group.type) || "other";
    const items = (Array.isArray(group.items) ? group.items : [])
      .map((item) => mapAdminSearchItem(item, type))
      .filter((item): item is AdminSearchItem => item != null);
    if (!items.length) continue;
    groups.push({
      type,
      label: asText(group.label) || GROUP_LABELS[type] || "Results",
      items,
    });
  }
  groups.sort((a, b) => {
    const ai = SEARCH_GROUP_ORDER.indexOf(a.type as (typeof SEARCH_GROUP_ORDER)[number]);
    const bi = SEARCH_GROUP_ORDER.indexOf(b.type as (typeof SEARCH_GROUP_ORDER)[number]);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
  const counted = groups.reduce((sum, group) => sum + group.items.length, 0);
  return {
    q: asText(row.q),
    total: asCount(row.total, counted),
    groups,
  };
}

export function flattenSearchResults(groups: AdminSearchGroup[]): AdminSearchItem[] {
  return groups.flatMap((group) => group.items);
}

export type HighlightPart = { text: string; match: boolean };

export function highlightMatch(text: string, query: string): HighlightPart[] {
  const source = text ?? "";
  const needle = query.trim();
  if (!source) return [];
  if (!needle) return [{ text: source, match: false }];
  const lower = source.toLowerCase();
  const find = needle.toLowerCase();
  const parts: HighlightPart[] = [];
  let cursor = 0;
  while (cursor < source.length) {
    const index = lower.indexOf(find, cursor);
    if (index === -1) {
      parts.push({ text: source.slice(cursor), match: false });
      break;
    }
    if (index > cursor) parts.push({ text: source.slice(cursor, index), match: false });
    parts.push({ text: source.slice(index, index + needle.length), match: true });
    cursor = index + needle.length;
  }
  return parts;
}

export type PaletteState = {
  open: boolean;
  query: string;
  activeIndex: number;
};

export type PaletteAction =
  | { type: "open" }
  | { type: "close" }
  | { type: "toggle" }
  | { type: "setQuery"; query: string }
  | { type: "move"; delta: number; count: number }
  | { type: "setIndex"; index: number }
  | { type: "results"; count: number };

export const INITIAL_PALETTE: PaletteState = {
  open: false,
  query: "",
  activeIndex: 0,
};

export function paletteReducer(state: PaletteState, action: PaletteAction): PaletteState {
  switch (action.type) {
    case "open":
      return { ...state, open: true, activeIndex: 0 };
    case "close":
      return { ...INITIAL_PALETTE };
    case "toggle":
      return state.open ? { ...INITIAL_PALETTE } : { ...state, open: true, activeIndex: 0 };
    case "setQuery":
      return { ...state, query: action.query, activeIndex: 0 };
    case "move": {
      if (action.count <= 0) return { ...state, activeIndex: 0 };
      const next = (state.activeIndex + action.delta + action.count) % action.count;
      return { ...state, activeIndex: next };
    }
    case "setIndex":
      return { ...state, activeIndex: Math.max(0, action.index) };
    case "results":
      if (action.count <= 0) return { ...state, activeIndex: 0 };
      return {
        ...state,
        activeIndex: Math.min(state.activeIndex, action.count - 1),
      };
    default:
      return state;
  }
}

type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

const fallbackStorage = memoryStorage();

function resolveStorage(storage?: StorageLike | null): StorageLike {
  if (storage) return storage;
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch {
    // Private mode or blocked storage.
  }
  return fallbackStorage;
}

export function readRecentSearches(storage?: StorageLike | null): string[] {
  try {
    const raw = resolveStorage(storage).getItem(RECENT_SEARCH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, RECENT_SEARCH_LIMIT);
  } catch {
    return [];
  }
}

export function pushRecentSearch(query: string, storage?: StorageLike | null): string[] {
  const value = query.trim();
  if (value.length < SEARCH_MIN_CHARS) return readRecentSearches(storage);
  const next = [value, ...readRecentSearches(storage).filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(
    0,
    RECENT_SEARCH_LIMIT,
  );
  try {
    resolveStorage(storage).setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors.
  }
  return next;
}

export function clearRecentSearches(storage?: StorageLike | null): string[] {
  try {
    resolveStorage(storage).removeItem(RECENT_SEARCH_KEY);
  } catch {
    // Ignore.
  }
  return [];
}

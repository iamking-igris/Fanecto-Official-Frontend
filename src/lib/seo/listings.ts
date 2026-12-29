/** Only anonymous, published API data can reach search-engine metadata. */
import { apiBaseUrl } from "../../api/config.ts";
import { validListingId, type SeoPage } from "./site.ts";

type PublicListing = { id?: unknown; status?: unknown; title?: unknown; area?: unknown; city?: unknown; state?: unknown; deleted_at?: unknown };
function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";
}
export function publishedId(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const row = value as PublicListing;
  return row.status === "published" && !row.deleted_at && validListingId(row.id) ? row.id : null;
}

export function listingSeo(id: string, value: unknown): SeoPage {
  const fallback: SeoPage = {
    title: "Property details | Fanecto",
    description: "Explore property details and inspection options on Fanecto.",
    index: false,
  };
  if (!validListingId(id) || publishedId(value) !== id) return fallback;
  const row = value as PublicListing;
  const title = cleanText(row.title, 90);
  if (!title) return fallback;
  const place = [...new Set([cleanText(row.area, 60), cleanText(row.city || row.state, 60)].filter(Boolean))].join(", ");
  return {
    title: title + " | Fanecto",
    description: ("Explore " + title + (place ? " in " + place : " in Nigeria") +
      ". View rental listing details and physical inspection options on Fanecto.").slice(0, 180),
    path: "/properties/" + encodeURIComponent(id),
    index: true,
  };
}

// Deliberately never use the session-aware API client here: a listing may be
// visible to its owner but must not appear in public metadata. An upstream
// error or anonymous 401 must not clear the user's session.
async function anonymousJson(path: string, signal?: AbortSignal): Promise<unknown> {
  const base = apiBaseUrl();
  if (!base) return null;
  const timeout = AbortSignal.timeout(2500);
  try {
    const response = await fetch(base + path, {
      headers: { Accept: "application/json" },
      credentials: "omit",
      redirect: "error",
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export async function loadListingSeo(id: string, signal?: AbortSignal): Promise<SeoPage> {
  const row = validListingId(id)
    ? await anonymousJson("/api/v1/properties/" + encodeURIComponent(id), signal)
    : null;
  return listingSeo(id, row);
}

export async function loadSitemapListings(): Promise<string[]> {
  const rows = await anonymousJson("/api/v1/properties?status=published&limit=200");
  if (!Array.isArray(rows)) return [];
  return rows.flatMap(row => {
    const id = publishedId(row);
    return id && cleanText(row.title, 90) ? [id] : [];
  });
}

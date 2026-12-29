/** Canonical public URLs and the indexable marketing-page allowlist. */
export const DEFAULT_SITE_URL = "https://fanecto.com";

export function resolveSiteOrigin(value?: string): string {
  try {
    const url = new URL(value?.trim() || DEFAULT_SITE_URL);
    if (url.protocol === "https:" && !url.username && !url.password &&
        url.pathname === "/" && !url.search && !url.hash && url.hostname.includes(".")) {
      return url.origin;
    }
  } catch { /* Ignore an invalid override rather than generate malformed URLs. */ }
  return DEFAULT_SITE_URL;
}

export function siteOrigin() {
  const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  return resolveSiteOrigin(env?.VITE_SITE_URL ?? (typeof process !== "undefined" ? process.env.VITE_SITE_URL : undefined));
}

export const PUBLIC_PAGES = {
  "/": {
    title: "Fanecto | Student Housing & Apartments in Nigeria",
    description: "Find student accommodation and apartments in Nigeria. Explore rental listings, arrange physical property inspections, connect with roommates and view fees before payment.",
  },
  "/properties": {
    title: "Find Student Accommodation & Apartments in Nigeria | Fanecto",
    description: "Browse student housing, self-contained rooms and apartments for rent in Nigeria. Search by area and compare property details, rent and inspection options.",
  },
  "/roommates": {
    title: "Find Roommates & Shared Student Accommodation | Fanecto",
    description: "Find roommates in Nigeria, post a shared accommodation listing for free, send a connection request and chat after approval and confirmed payment.",
  },
  "/about": {
    title: "About Fanecto | Nigerian Student Housing Marketplace",
    description: "Learn how Fanecto connects students and apartment seekers with landlords, agents and property inspectors across Nigeria.",
  },
  "/how-it-works": {
    title: "How Fanecto Works | Find, Inspect & Rent a Home",
    description: "Learn how to find a rental home, request a physical inspection, connect with landlords or agents, and pay through Fanecto.",
  },
  "/pricing": {
    title: "Pricing & Rental Platform Fees | Fanecto",
    description: "Understand Fanecto's rental, inspection and roommate connection fees before making a payment. See how platform charges work.",
  },
  "/faq": {
    title: "Frequently Asked Questions | Fanecto",
    description: "Answers to common questions about renting accommodation, inspections, property listings, identity verification and payments on Fanecto.",
  },
  "/help": {
    title: "Help Centre | Fanecto",
    description: "Get help with housing searches, inspections, roommate connections, rental payments, verification and account issues on Fanecto.",
  },
  "/contact": {
    title: "Contact Fanecto | Housing & Platform Enquiries",
    description: "Find out how to contact Fanecto about accommodation listings, inspections, platform questions and account support.",
  },
  "/privacy": {
    title: "Privacy Policy | Fanecto",
    description: "Read Fanecto's privacy policy, including how account information, identity verification evidence and transaction data are handled.",
  },
  "/terms": {
    title: "Terms of Use | Fanecto",
    description: "Read the terms of use for Fanecto's housing marketplace, listings, inspections, roommate connections and payments.",
  },
} as const;

type PublicPath = keyof typeof PUBLIC_PAGES;
export type SeoPage = { title: string; description: string; path?: string; index: boolean };

export function publicPageSeo(routeId: string): SeoPage {
  const path = routeId === "/" ? "/" : routeId.replace(/\/+$/, "");
  if (Object.hasOwn(PUBLIC_PAGES, path)) {
    return { ...PUBLIC_PAGES[path as PublicPath], path, index: true };
  }
  const accountTitles: Record<string, string> = {
    "/login": "Sign in | Fanecto",
    "/register": "Create your Fanecto account",
    "/forgot-password": "Account recovery | Fanecto",
  };
  return {
    title: accountTitles[path] ?? "Fanecto",
    description: "Fanecto's housing marketplace and account workspace.",
    index: false,
  };
}

export function seoHead(page: SeoPage) {
  return {
    meta: [
      { title: page.title },
      { name: "description", content: page.description },
      { name: "robots", content: page.index ? "index, follow, max-image-preview:large" : "noindex, follow" },
    ],
    links: page.index && page.path ? [{ rel: "canonical", href: siteOrigin() + page.path }] : [],
  };
}

export function homeStructuredData() {
  const origin = siteOrigin();
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": origin + "/#organization", name: "Fanecto", url: origin + "/", logo: origin + "/brand/icon.jpg" },
      { "@type": "WebSite", "@id": origin + "/#website", name: "Fanecto", url: origin + "/", publisher: { "@id": origin + "/#organization" }, inLanguage: "en-NG" },
    ],
  };
}

const escapeXml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");

export function sitemapXml(listingIds: string[] = [], origin = siteOrigin()) {
  const paths = [...Object.keys(PUBLIC_PAGES), ...new Set(listingIds.filter(validListingId).map(id => "/properties/" + encodeURIComponent(id)))];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map(path => "  <url><loc>" + escapeXml(origin + path) + "</loc></url>").join("\n") +
    "\n</urlset>\n";
}

export function robotsTxt(origin = siteOrigin()) {
  // Allow crawling so search engines can read noindex tags on private pages.
  // API endpoints are not documents. Authorization remains enforced separately.
  return "User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: " + origin + "/sitemap.xml\n";
}

export function validListingId(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
}

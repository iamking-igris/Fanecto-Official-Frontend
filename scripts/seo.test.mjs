import assert from "node:assert/strict";
import test from "node:test";
import { PUBLIC_PAGES, publicPageSeo, robotsTxt, sitemapXml, resolveSiteOrigin, seoHead, homeStructuredData } from "../src/lib/seo/site.ts";
import { listingSeo, publishedId, loadListingSeo, loadSitemapListings } from "../src/lib/seo/listings.ts";
import { injectGrokPwaHead, renderWebManifest } from "./grok-pwa-shared.mjs";

test("all public marketing paths have unique titles and clean canonical URLs", () => {
  const titles = new Set();
  for (const path of Object.keys(PUBLIC_PAGES)) {
    const page = publicPageSeo(path);
    assert.equal(page.index, true);
    assert.ok(page.description.length > 60);
    assert.ok(!titles.has(page.title));
    titles.add(page.title);
    assert.equal(seoHead(page).links[0].href, "https://fanecto.com" + path);
  }
  assert.equal(publicPageSeo("/properties/").path, "/properties");
  assert.equal(publicPageSeo("/roommates/").path, "/roommates");
});

test("account, private workspaces and unknown paths are never allowed in static SEO", () => {
  for (const path of ["/login", "/register", "/forgot-password", "/admin/", "/dashboard", "/agent/payments", "/messages", "/roommates/new", "/roommates/private-listing", "/settings", "/properties/123", "__root__", "/unknown"]) {
    const page = publicPageSeo(path);
    assert.equal(page.index, false, path);
    assert.deepEqual(seoHead(page).links, []);
    assert.equal(seoHead(page).meta.find(item => item.name === "robots").content, "noindex, follow");
  }
});

test("domain config and sitemap are consistent; invalid ids cannot become URL paths", () => {
  const origin = resolveSiteOrigin("https://www.example.com/");
  assert.equal(origin, "https://www.example.com");
  for (const value of ["http://fanecto.com", "https://fanecto.com/private", "https://name:pass@fanecto.com", "https://fanecto.com?query=x"]) assert.equal(resolveSiteOrigin(value), "https://fanecto.com");
  assert.match(robotsTxt(origin), /Sitemap: https:\/\/www\.example\.com\/sitemap\.xml/);
  assert.doesNotMatch(robotsTxt(origin), /Disallow: \/admin/);
  const xml = sitemapXml(["one", "one", "../settings", "x?token=private"], origin);
  assert.equal((xml.match(/<loc>/g) || []).length, Object.keys(PUBLIC_PAGES).length + 1);
  assert.match(xml, /https:\/\/www\.example\.com\/properties\/one/);
  assert.doesNotMatch(xml, /\/admin|\/settings|\/login|token=/);
  assert.equal(homeStructuredData()["@graph"][0].url, "https://fanecto.com/");
});

test("only published matching listings generate indexable metadata; no address or account data", () => {
  const row = { id: "one", status: "published", title: "Campus flat", area: "Yaba", city: "Lagos", address_line: "Exact address", owner_user_id: "private", description: "Private phone" };
  const page = listingSeo("one", row);
  assert.equal(page.index, true);
  assert.match(page.description, /Yaba, Lagos/);
  assert.equal(page.path, "/properties/one");
  assert.doesNotMatch(JSON.stringify(page), /Exact address|private|Private phone/);
  for (const bad of [{...row, status:"draft"}, {...row,status:"rented"}, {...row,deleted_at:"date"}, {...row,id:"wrong"}, null]) assert.equal(listingSeo("one", bad).index, false);
  assert.equal(publishedId({...row, status:"paused"}), null);
});

test("anonymous listing lookups omit credentials, and sitemap filters unpublished data", async () => {
  const previous = process.env.VITE_API_BASE_URL;
  const savedFetch = globalThis.fetch;
  process.env.VITE_API_BASE_URL = "https://api.example.com";
  const row = {id:"one", title:"Room", status:"published"};
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(options.credentials, "omit");
      assert.equal(options.headers.Authorization, undefined);
      if (url.includes("?")) return Response.json([row, {id:"draft", title:"Draft", status:"draft"}, {...row,id:"deleted",deleted_at:"date"}]);
      return Response.json(row);
    };
    assert.equal((await loadListingSeo("one")).index, true);
    assert.deepEqual(await loadSitemapListings(), ["one"]);
    globalThis.fetch = async () => new Response(null, {status: 404});
    assert.equal((await loadListingSeo("one")).index, false);
    assert.deepEqual(await loadSitemapListings(), []);
  } finally {
    globalThis.fetch = savedFetch;
    if (previous === undefined) delete process.env.VITE_API_BASE_URL; else process.env.VITE_API_BASE_URL = previous;
  }
});

test("social preview uses the page-specific canonical, title and description; platform chrome remains", () => {
  const html = '<html><head><title>Homes &amp; Rooms | Fanecto</title><meta content="Find housing &amp; rooms" name="description"><link href="https://fanecto.com/properties" rel="canonical"></head><body></body></html>';
  const result = injectGrokPwaHead(html, { host: "preview.vercel.app", site: {title:"Fanecto", card:"custom", useDocumentMetadata:true} });
  assert.match(result, /property="og:title" content="Homes &amp; Rooms \| Fanecto"/);
  assert.match(result, /property="og:description" content="Find housing &amp; rooms"/);
  assert.match(result, /property="og:url" content="https:\/\/fanecto\.com\/properties"/);
  assert.match(result, /property="og:image" content="https:\/\/fanecto\.com\/og\.jpg"/);
  assert.match(result, /name="twitter:title"/);
  assert.match(result, /rel="manifest"/);
});


test("Fanecto uses its own icon without injecting the generic platform icon", () => {
  const site = { title: "Fanecto", appIcon: "/apple-touch-icon.png" };
  const html = '<html><head><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"></head><body></body></html>';
  const out = injectGrokPwaHead(html, { host: "fanecto.com", site });
  assert.equal((out.match(/rel="apple-touch-icon"/g) || []).length, 1);
  assert.doesNotMatch(out, /\/__grok\/icon-180\.png/);
  const manifest = JSON.parse(renderWebManifest("fanecto.com", site));
  assert.equal(manifest.name, "Fanecto");
  assert.equal(manifest.icons[0].src, "/apple-touch-icon.png");
  assert.equal(JSON.parse(renderWebManifest("demo.grok.me")).icons[0].src, "/__grok/icon-180.png");
});

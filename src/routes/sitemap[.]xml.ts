import { createFileRoute } from "@tanstack/react-router";
import { sitemapXml } from "@/lib/seo/site";
import { loadSitemapListings } from "@/lib/seo/listings";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => new Response(sitemapXml(await loadSitemapListings()), {
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=300",
        },
      }),
    },
  },
});

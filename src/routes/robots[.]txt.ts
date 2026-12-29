import { createFileRoute } from "@tanstack/react-router";
import { robotsTxt } from "@/lib/seo/site";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () => new Response(robotsTxt(), {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=300",
        },
      }),
    },
  },
});

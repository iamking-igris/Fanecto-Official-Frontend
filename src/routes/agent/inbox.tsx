import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/agent/inbox")({
  validateSearch: z.object({ c: z.string().optional() }),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/agent/messages",
      search: search.c ? { c: search.c } : {},
    });
  },
});

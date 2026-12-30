import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/inspector/inbox")({
  validateSearch: z.object({ c: z.string().optional() }),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/inspector/messages",
      search: search.c ? { c: search.c } : {},
    });
  },
});

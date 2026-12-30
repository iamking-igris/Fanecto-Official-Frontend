import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

const searchSchema = z.object({
  c: z.string().optional(),
  id: z.string().optional(),
});

export const Route = createFileRoute("/admin/messages")({
  validateSearch: searchSchema,
  beforeLoad: ({ search }) => {
    const id = (search.id || search.c || "").trim();
    throw redirect({
      to: "/admin/communications",
      search: id ? { id } : {},
    });
  },
});

import { z } from "zod";

export const adminFilters = z.object({
  q: z.string().trim().max(120).catch("").default(""),
  status: z.string().max(30).catch("").default(""),
  page: z.coerce.number().int().min(1).max(999).catch(1).default(1),
});

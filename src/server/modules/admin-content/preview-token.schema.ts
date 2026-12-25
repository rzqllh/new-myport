import { z } from "zod";

export const requestSchema = z.object({
  resourceType: z.enum(["work", "insight"]),
  resourceId: z.string().uuid(),
  locale: z.enum(["en", "id"]),
});

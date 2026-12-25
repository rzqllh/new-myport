import { z } from "zod";

export const requestSchema = z.object({
  revisionId: z.string().uuid(),
});

import { z } from "zod";

export const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        parts: z
          .array(
            z.object({
              text: z.string().trim().min(1).max(4_000),
            })
          )
          .min(1)
          .max(4),
      })
    )
    .min(1)
    .max(24),
  sessionToken: z.string().max(4_096).optional(),
});

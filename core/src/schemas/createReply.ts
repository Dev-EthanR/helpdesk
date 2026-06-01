import { z } from "zod";

export const createReplySchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Reply cannot be empty")
    .max(1000, "Reply cannot exceed 1000 characters"),
});
export type CreateReplyValues = z.infer<typeof createReplySchema>;

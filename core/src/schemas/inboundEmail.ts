import { z } from "zod";

export const inboundEmailSchema = z.object({
  subject: z.string().trim().min(1, "Subject is required"),
  body: z.string().trim().min(1, "Body is required"),
  fromEmail: z.string().trim().email("Invalid email"),
  fromName: z.string().trim().optional(),
});
export type InboundEmailValues = z.infer<typeof inboundEmailSchema>;

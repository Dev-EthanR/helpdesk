import { z } from "zod";

export const messageSchema = z.object({
  id: z.string(),
  body: z.string(),
  senderType: z.enum(["agent", "customer"]),
  ticketId: z.string(),
  createdAt: z.string(),
});
export type Message = z.infer<typeof messageSchema>;

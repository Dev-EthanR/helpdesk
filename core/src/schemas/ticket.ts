import { z } from "zod";

export const TicketStatus = {
  new: "new",
  processing: "processing",
  open: "open",
  resolved: "resolved",
  closed: "closed",
} as const;

export const TicketCategory = {
  general_question: "general_question",
  technical_question: "technical_question",
  refund_request: "refund_request",
} as const;

export const ticketSchema = z.object({
  id: z.string(),
  subject: z.string(),
  body: z.string(),
  status: z.nativeEnum(TicketStatus),
  category: z.nativeEnum(TicketCategory),
  fromEmail: z.string(),
  fromName: z.string().nullable(),
  assigneeId: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Ticket = z.infer<typeof ticketSchema>;

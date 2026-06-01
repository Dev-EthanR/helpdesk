import { z } from "zod";

export const assignTicketSchema = z.object({
  assigneeId: z.string().min(1, "Assignee ID is required").nullable(),
});
export type AssignTicketValues = z.infer<typeof assignTicketSchema>;

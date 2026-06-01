import { z } from "zod";

export const ticketStatsSchema = z.object({
  totalTickets: z.number(),
  openTickets: z.number(),
  aiResolvedCount: z.number(),
  aiResolvedPercent: z.number(),
  avgResolutionMs: z.number().nullable(),
});

export type TicketStats = z.infer<typeof ticketStatsSchema>;

export const ticketDailyCountSchema = z.object({
  date: z.string(),
  count: z.number(),
});

export type TicketDailyCount = z.infer<typeof ticketDailyCountSchema>;

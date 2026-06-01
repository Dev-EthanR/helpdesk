CREATE OR REPLACE FUNCTION get_ticket_stats()
RETURNS TABLE (
  "totalTickets"      integer,
  "openTickets"       integer,
  "aiResolvedCount"   integer,
  "aiResolvedPercent" integer,
  "avgResolutionMs"   double precision
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    COUNT(*)::integer
      AS "totalTickets",
    COUNT(*) FILTER (WHERE status = 'open')::integer
      AS "openTickets",
    COUNT(*) FILTER (WHERE "resolvedByAi" = true)::integer
      AS "aiResolvedCount",
    CASE
      WHEN COUNT(*) > 0
        THEN ROUND(
          COUNT(*) FILTER (WHERE "resolvedByAi" = true)::numeric
          / COUNT(*) * 100
        )::integer
      ELSE 0
    END
      AS "aiResolvedPercent",
    ROUND(
      AVG(EXTRACT(EPOCH FROM ("resolvedAt" - "createdAt")) * 1000)
        FILTER (WHERE "resolvedAt" IS NOT NULL)
    )
      AS "avgResolutionMs"
  FROM "Ticket";
$$;

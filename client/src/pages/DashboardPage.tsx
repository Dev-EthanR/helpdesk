import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { cn } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { TicketStats, TicketDailyCount } from "@helpdesk/core";

const API = import.meta.env.VITE_API_URL ?? "";

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

function formatDateLabel(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

type StatCardProps = {
  label: string;
  value: string | number;
  sub?: string;
  highlight?: boolean;
  className?: string;
};

function StatCard({ label, value, sub, highlight, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "card-panel flex flex-col gap-3",
        highlight && "border-primary/30 bg-primary/5",
        className
      )}
    >
      <p className="text-xs font-bold tracking-widest uppercase text-muted-foreground/70">{label}</p>
      <p className={cn(
        "text-4xl font-bold tracking-tight leading-none",
        highlight ? "text-primary" : "text-foreground"
      )}>
        {value}
      </p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
  if (active && payload?.length) {
    return (
      <div className="rounded-lg border border-white/10 bg-card px-3 py-2 shadow-xl text-xs">
        <p className="text-muted-foreground mb-1">{label}</p>
        <p className="font-bold text-primary">{payload[0].value} tickets</p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const { data: stats, isPending: statsPending, isError: statsError } = useQuery({
    queryKey: ["tickets", "stats"],
    queryFn: () =>
      axios
        .get<TicketStats>(`${API}/api/tickets/stats`, { withCredentials: true })
        .then((r) => r.data),
  });

  const { data: dailyCounts, isPending: countsPending } = useQuery({
    queryKey: ["tickets", "daily-counts"],
    queryFn: () =>
      axios
        .get<TicketDailyCount[]>(`${API}/api/tickets/daily-counts`, { withCredentials: true })
        .then((r) => r.data),
  });

  if (statsPending) {
    return (
      <div className="p-8 max-w-5xl mx-auto">
        <div className="mb-8">
          <p className="text-xs font-bold tracking-widest uppercase text-muted-foreground/50 mb-1">Overview</p>
          <h1 className="text-3xl font-bold">Dashboard</h1>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={cn("card-panel animate-pulse", i === 4 && "sm:col-span-2 lg:col-span-1")}>
              <div className="h-3 bg-white/8 rounded w-2/3 mb-4" />
              <div className="h-9 bg-white/8 rounded w-1/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (statsError || !stats) {
    return (
      <div className="p-8 max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
        <p className="text-sm text-destructive">Failed to load dashboard stats.</p>
      </div>
    );
  }

  const chartData = (dailyCounts ?? []).map((d) => ({
    date: formatDateLabel(d.date),
    Tickets: d.count,
  }));

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-bold tracking-widest uppercase text-muted-foreground/50 mb-1">Overview</p>
        <h1 className="text-3xl font-bold">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Total Tickets" value={stats.totalTickets} />
        <StatCard label="Open Tickets" value={stats.openTickets} highlight />
        <StatCard
          label="Resolved by AI"
          value={stats.aiResolvedCount}
          sub="auto-resolved"
        />
        <StatCard
          label="AI Resolution Rate"
          value={`${stats.aiResolvedPercent}%`}
          sub="of all tickets"
        />
        <StatCard
          label="Avg Resolution"
          value={stats.avgResolutionMs != null ? formatDuration(stats.avgResolutionMs) : "—"}
          sub={stats.avgResolutionMs != null ? "creation to resolved" : "no resolved tickets"}
          className="sm:col-span-2 lg:col-span-1"
        />
      </div>

      <div className="mt-6 card-panel">
        <p className="text-xs font-bold tracking-widest uppercase text-muted-foreground/60 mb-6">
          Tickets per day — last 30 days
        </p>
        {countsPending ? (
          <div className="h-48 animate-pulse bg-white/4 rounded-lg" />
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "oklch(0.52 0.02 260)", fontFamily: "JetBrains Mono" }}
                tickLine={false}
                axisLine={false}
                interval={4}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "oklch(0.52 0.02 260)", fontFamily: "JetBrains Mono" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "oklch(1 0 0 / 4%)" }} />
              <Bar dataKey="Tickets" fill="oklch(0.79 0.17 76)" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

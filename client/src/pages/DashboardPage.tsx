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

const API = import.meta.env.VITE_API_URL;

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
  className?: string;
};

function StatCard({ label, value, sub, className }: StatCardProps) {
  return (
    <div className={cn("rounded-xl border border-gray-200 bg-white p-6 shadow-sm", className)}>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
      {sub && <p className="mt-1 text-sm text-gray-400">{sub}</p>}
    </div>
  );
}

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
        <h1 className="text-2xl font-bold mb-8">Dashboard</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "rounded-xl border border-gray-200 bg-white p-6 shadow-sm animate-pulse",
                i === 4 && "sm:col-span-2 lg:col-span-1",
              )}
            >
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-3" />
              <div className="h-8 bg-gray-200 rounded w-1/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (statsError || !stats) {
    return (
      <div className="p-8 max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold mb-8">Dashboard</h1>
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
      <h1 className="text-2xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Total Tickets" value={stats.totalTickets} />
        <StatCard label="Open Tickets" value={stats.openTickets} />
        <StatCard
          label="Resolved by AI"
          value={stats.aiResolvedCount}
          sub="tickets auto-resolved"
        />
        <StatCard
          label="AI Resolution Rate"
          value={`${stats.aiResolvedPercent}%`}
          sub="of all tickets"
        />
        <StatCard
          label="Avg Resolution Time"
          value={stats.avgResolutionMs != null ? formatDuration(stats.avgResolutionMs) : "—"}
          sub={stats.avgResolutionMs != null ? "from creation to resolved" : "no resolved tickets yet"}
          className="sm:col-span-2 lg:col-span-1"
        />
      </div>

      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-medium text-gray-500 mb-6">Tickets per day — last 30 days</h2>
        {countsPending ? (
          <div className="h-48 animate-pulse bg-gray-100 rounded-lg" />
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                tickLine={false}
                axisLine={false}
                interval={4}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "#f9fafb" }}
                contentStyle={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  fontSize: 12,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                }}
              />
              <Bar dataKey="Tickets" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type TimePoint = { label: string; count: number };
export type LocationCount = { location: string; count: number };

const INDIGO = "#4f46e5";
const EMERALD = "#10b981";
const LOCATION_COLORS = ["#4f46e5", "#6366f1", "#7c3aed", "#8b5cf6", "#a855f7", "#c084fc"];

export default function AdminCharts({
  signups,
  listings,
  topLocations,
}: {
  signups: TimePoint[];
  listings: TimePoint[];
  topLocations: LocationCount[];
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="New signups over time" subtitle="Users joined in the last 6 months">
          {mounted ? (
            <TimeAreaChart data={signups} color={EMERALD} gradientId="fillSignups" unit="signup" />
          ) : (
            <ChartSkeleton />
          )}
        </ChartCard>

        <ChartCard title="Listings created over time" subtitle="New posts in the last 6 months">
          {mounted ? (
            <TimeAreaChart data={listings} color={INDIGO} gradientId="fillCreated" unit="listing" />
          ) : (
            <ChartSkeleton />
          )}
        </ChartCard>
      </div>

      <ChartCard title="Top locations" subtitle="Neighborhoods with the most active listings">
        {!mounted ? (
          <ChartSkeleton height={Math.max(160, topLocations.length * 44)} />
        ) : topLocations.length === 0 ? (
          <EmptyChart />
        ) : (
          <ResponsiveContainer width="100%" height={Math.max(160, topLocations.length * 44)}>
            <BarChart
              data={topLocations}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="location"
                width={150}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#475569", fontSize: 12 }}
              />
              <Tooltip content={<ChartTooltip unit="listing" />} cursor={{ fill: "#eef2ff" }} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={28}>
                {topLocations.map((_, i) => (
                  <Cell key={i} fill={LOCATION_COLORS[i % LOCATION_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>
    </div>
  );
}

function TimeAreaChart({
  data,
  color,
  gradientId,
  unit,
}: {
  data: TimePoint[];
  color: string;
  gradientId: string;
  unit: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} width={32} />
        <Tooltip content={<ChartTooltip unit={unit} />} cursor={{ stroke: "#cbd5e1" }} />
        <Area
          type="monotone"
          dataKey="count"
          stroke={color}
          strokeWidth={2.5}
          fill={`url(#${gradientId})`}
          dot={{ r: 3, fill: color, strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
  unit: string;
}) {
  if (!active || !payload?.length) return null;
  const value = payload[0].value;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="text-sm font-bold text-slate-900">
        {value} {unit}
        {value === 1 ? "" : "s"}
      </p>
    </div>
  );
}

function ChartSkeleton({ height = 240 }: { height?: number }) {
  return <div className="w-full animate-pulse rounded-lg bg-slate-100" style={{ height }} />;
}

function EmptyChart() {
  return (
    <div className="grid h-40 place-items-center rounded-lg bg-slate-50 text-center">
      <p className="text-sm text-slate-400">No active listings yet.</p>
    </div>
  );
}

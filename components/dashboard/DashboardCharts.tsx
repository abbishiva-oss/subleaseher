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
export type PriceBucket = { range: string; count: number };

const INDIGO = "#4f46e5";
const PRICE_COLORS = ["#a5b4fc", "#818cf8", "#6366f1", "#4f46e5", "#4338ca"];

export default function DashboardCharts({
  overTime,
  priceBuckets,
}: {
  overTime: TimePoint[];
  priceBuckets: PriceBucket[];
}) {
  // Recharts measures the DOM, so only render after mount to avoid any
  // SSR/hydration size mismatch. A skeleton holds the layout until then.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const hasPriceData = priceBuckets.some((b) => b.count > 0);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <ChartCard
        title="Listings over time"
        subtitle="New posts in the last 6 months"
      >
        {!mounted ? (
          <ChartSkeleton />
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={overTime} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="fillListings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={INDIGO} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={INDIGO} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                width={32}
              />
              <Tooltip content={<ChartTooltip unit="listing" />} cursor={{ stroke: "#cbd5e1" }} />
              <Area
                type="monotone"
                dataKey="count"
                stroke={INDIGO}
                strokeWidth={2.5}
                fill="url(#fillListings)"
                dot={{ r: 3, fill: INDIGO, strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard
        title="Price distribution"
        subtitle="Your listings by monthly rent"
      >
        {!mounted ? (
          <ChartSkeleton />
        ) : hasPriceData ? (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={priceBuckets} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="range"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                interval={0}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                width={32}
              />
              <Tooltip content={<ChartTooltip unit="listing" />} cursor={{ fill: "#eef2ff" }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {priceBuckets.map((_, i) => (
                  <Cell key={i} fill={PRICE_COLORS[i % PRICE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart />
        )}
      </ChartCard>
    </div>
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

function ChartSkeleton() {
  return <div className="h-[240px] w-full animate-pulse rounded-lg bg-slate-100" />;
}

function EmptyChart() {
  return (
    <div className="grid h-[240px] place-items-center rounded-lg bg-slate-50 text-center">
      <p className="text-sm text-slate-400">Post a listing to see your price distribution.</p>
    </div>
  );
}

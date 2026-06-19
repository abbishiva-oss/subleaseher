import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { isAdminEmail } from "@/lib/admin";
import { formatPriceFromCents } from "@/lib/format";
import AdminCharts, {
  type LocationCount,
  type TimePoint,
} from "@/components/admin/AdminCharts";

// Always reflects live platform data.
export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const user = await getSessionUser();
  if (!user || !isAdminEmail(user.email)) redirect("/");

  const [
    totalUsers,
    totalListings,
    activeListings,
    totalMessages,
    priceAgg,
    userDates,
    listingDates,
    locationGroups,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.listing.count(),
    prisma.listing.count({ where: { isActive: true } }),
    prisma.message.count(),
    prisma.listing.aggregate({ _avg: { price: true } }),
    prisma.user.findMany({ select: { createdAt: true } }),
    prisma.listing.findMany({ select: { createdAt: true } }),
    prisma.listing.groupBy({
      by: ["location"],
      where: { isActive: true },
      _count: { location: true },
      orderBy: { _count: { location: "desc" } },
      take: 6,
    }),
  ]);

  const avgPrice = Math.round(priceAgg._avg.price ?? 0);
  const signups = buildOverTime(userDates.map((u) => u.createdAt));
  const listingsOverTime = buildOverTime(listingDates.map((l) => l.createdAt));
  const topLocations: LocationCount[] = locationGroups.map((g) => ({
    location: shortLocation(g.location),
    count: g._count.location,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admin analytics</h1>
            <span className="badge-indigo">Platform</span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            A bird&apos;s-eye view of activity across SubleaseHub.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total users" value={totalUsers} accent="indigo" icon={<UsersIcon />} />
        <StatCard
          label="Total listings"
          value={totalListings}
          sub={`${activeListings} active`}
          accent="violet"
          icon={<HomeIcon />}
        />
        <StatCard
          label="Messages sent"
          value={totalMessages}
          accent="emerald"
          icon={<ChatIcon />}
        />
        <StatCard
          label="Avg. listing price"
          value={avgPrice > 0 ? `${formatPriceFromCents(avgPrice)}/mo` : "—"}
          accent="amber"
          icon={<TagIcon />}
        />
      </div>

      <div className="mt-6">
        <AdminCharts
          signups={signups}
          listings={listingsOverTime}
          topLocations={topLocations}
        />
      </div>
    </div>
  );
}

// ---- Aggregation helpers ----

function buildOverTime(dates: Date[]): TimePoint[] {
  const now = new Date();
  const points: (TimePoint & { key: string })[] = [];
  for (let i = 5; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    points.push({
      key: `${dt.getFullYear()}-${dt.getMonth()}`,
      label: dt.toLocaleString("en-US", { month: "short" }),
      count: 0,
    });
  }
  const index = new Map(points.map((p, i) => [p.key, i]));
  for (const date of dates) {
    const dt = new Date(date);
    const i = index.get(`${dt.getFullYear()}-${dt.getMonth()}`);
    if (i !== undefined) points[i].count++;
  }
  return points.map(({ label, count }) => ({ label, count }));
}

/** Use the leading segment of a location for a compact chart label. */
function shortLocation(location: string): string {
  return location.split(",")[0].trim();
}

// ---- UI ----

const ACCENTS = {
  indigo: "bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-indigo-500/30",
  violet: "bg-gradient-to-br from-violet-500 to-violet-600 shadow-violet-500/30",
  emerald: "bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-emerald-500/30",
  amber: "bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/30",
} as const;

function StatCard({
  label,
  value,
  sub,
  accent,
  icon,
}: {
  label: string;
  value: number | string;
  sub?: string;
  accent: keyof typeof ACCENTS;
  icon: React.ReactNode;
}) {
  return (
    <div className="card card-hover p-5">
      <div className={`grid h-12 w-12 place-items-center rounded-2xl text-white shadow-lg ${ACCENTS[accent]}`}>
        {icon}
      </div>
      <div className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">{value}</div>
      <div className="mt-0.5 text-xs font-medium text-slate-500">
        {label}
        {sub ? <span className="text-slate-400"> · {sub}</span> : null}
      </div>
    </div>
  );
}

function iconProps() {
  return {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
}

function UsersIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function HomeIcon() {
  return (
    <svg {...iconProps()}>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M9 22V12h6v10" />
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function TagIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
      <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
    </svg>
  );
}

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { formatPriceFromCents } from "@/lib/format";
import DashboardCharts, {
  type PriceBucket,
  type TimePoint,
} from "@/components/dashboard/DashboardCharts";

export default async function DashboardOverview() {
  const user = await getSessionUser();
  if (!user) return null; // layout already guards this

  const [listings, unreadCount, sentCount] = await Promise.all([
    prisma.listing.findMany({
      where: { userId: user.id },
      select: { price: true, isActive: true, createdAt: true },
    }),
    prisma.message.count({ where: { recipientId: user.id, isRead: false } }),
    prisma.message.count({ where: { senderId: user.id } }),
  ]);

  const listingCount = listings.length;
  const activeCount = listings.filter((l) => l.isActive).length;
  const avgPrice =
    listingCount > 0
      ? Math.round(listings.reduce((sum, l) => sum + l.price, 0) / listingCount)
      : 0;

  const overTime = buildOverTime(listings.map((l) => l.createdAt));
  const priceBuckets = buildPriceBuckets(listings.map((l) => l.price));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Welcome back, {user.name.split(" ")[0]} 👋
        </h2>
        <p className="text-sm text-slate-500">Here&apos;s an overview of your activity.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total listings"
          value={listingCount}
          accent="indigo"
          icon={<HomeIcon />}
        />
        <StatCard
          label="Active listings"
          value={activeCount}
          accent="emerald"
          icon={<CheckIcon />}
        />
        <StatCard
          label="Unread messages"
          value={unreadCount}
          accent={unreadCount > 0 ? "rose" : "slate"}
          icon={<MailIcon />}
        />
        <StatCard
          label="Avg. monthly rent"
          value={avgPrice > 0 ? formatPriceFromCents(avgPrice) : "—"}
          accent="violet"
          icon={<TagIcon />}
        />
      </div>

      <DashboardCharts overTime={overTime} priceBuckets={priceBuckets} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link href="/dashboard/listings" className="card card-hover flex items-center justify-between p-5">
          <div>
            <p className="font-semibold text-slate-900">Manage your listings</p>
            <p className="mt-1 text-sm text-slate-500">Edit, deactivate, or remove your posts.</p>
          </div>
          <ArrowIcon />
        </Link>
        <Link href="/dashboard/messages" className="card card-hover flex items-center justify-between p-5">
          <div>
            <p className="font-semibold text-slate-900">View messages</p>
            <p className="mt-1 text-sm text-slate-500">
              Reply to interested students{sentCount > 0 ? ` · ${sentCount} sent` : ""}.
            </p>
          </div>
          <ArrowIcon />
        </Link>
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
    const d = new Date(date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const i = index.get(key);
    if (i !== undefined) points[i].count++;
  }
  return points.map(({ label, count }) => ({ label, count }));
}

function buildPriceBuckets(pricesInCents: number[]): PriceBucket[] {
  const buckets: (PriceBucket & { min: number; max: number })[] = [
    { range: "<$800", min: 0, max: 800, count: 0 },
    { range: "$800–1k", min: 800, max: 1000, count: 0 },
    { range: "$1k–1.2k", min: 1000, max: 1200, count: 0 },
    { range: "$1.2k–1.5k", min: 1200, max: 1500, count: 0 },
    { range: "$1.5k+", min: 1500, max: Infinity, count: 0 },
  ];
  for (const cents of pricesInCents) {
    const dollars = cents / 100;
    const bucket = buckets.find((b) => dollars >= b.min && dollars < b.max);
    if (bucket) bucket.count++;
  }
  return buckets.map(({ range, count }) => ({ range, count }));
}

// ---- UI ----

const ACCENTS = {
  indigo: "bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-indigo-500/30",
  emerald: "bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-emerald-500/30",
  rose: "bg-gradient-to-br from-rose-500 to-rose-600 shadow-rose-500/30",
  violet: "bg-gradient-to-br from-violet-500 to-violet-600 shadow-violet-500/30",
  slate: "bg-gradient-to-br from-slate-400 to-slate-500 shadow-slate-500/20",
} as const;

function StatCard({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: number | string;
  accent: keyof typeof ACCENTS;
  icon: React.ReactNode;
}) {
  return (
    <div className="card card-hover p-5">
      <div className={`grid h-12 w-12 place-items-center rounded-2xl text-white shadow-lg ${ACCENTS[accent]}`}>
        {icon}
      </div>
      <div className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">{value}</div>
      <div className="mt-0.5 text-xs font-medium text-slate-500">{label}</div>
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

function HomeIcon() {
  return (
    <svg {...iconProps()}>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M9 22V12h6v10" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg {...iconProps()}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 5L2 7" />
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
function ArrowIcon() {
  return (
    <svg {...iconProps()} className="text-slate-300">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

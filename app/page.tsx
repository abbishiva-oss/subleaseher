import Link from "next/link";
import { listingFiltersSchema } from "@/lib/validations";
import { getListings, getFavoriteListingIds } from "@/lib/queries";
import { getSessionUser } from "@/lib/session";
import ListingCard from "@/components/ListingCard";

// Reads from the database per request; don't prerender at build time.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const filters = listingFiltersSchema.parse({ pageSize: "6" });
  const [{ listings, pagination }, sessionUser] = await Promise.all([
    getListings(filters),
    getSessionUser(),
  ]);
  const favorites = await getFavoriteListingIds(sessionUser?.id);

  return (
    <div>
      {/* ---- Hero ---- */}
      <section className="relative overflow-hidden border-b border-slate-200/60">
        {/* Vibrant animated mesh backdrop */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-100 via-violet-50/60 to-background" />
          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-400/30 blur-3xl animate-blob" />
          <div className="absolute -right-24 -top-10 h-96 w-96 rounded-full bg-fuchsia-400/25 blur-3xl animate-blob [animation-delay:6s]" />
          <div className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-sky-400/25 blur-3xl animate-blob [animation-delay:12s]" />
          {/* subtle grid, faded toward edges */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(99,102,241,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.06) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage:
                "radial-gradient(ellipse at 50% 35%, black, transparent 72%)",
              WebkitMaskImage:
                "radial-gradient(ellipse at 50% 35%, black, transparent 72%)",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 py-24 text-center sm:py-32 lg:py-36">
          <span className="badge-indigo animate-fade-in-up shadow-sm">
            🎓 Verified by your .edu email
          </span>
          <h1 className="mx-auto mt-6 max-w-4xl text-5xl font-extrabold leading-[1.02] tracking-tight text-slate-900 animate-fade-in-up [animation-delay:60ms] sm:text-6xl lg:text-[5.25rem]">
            Your campus sublease, <span className="gradient-text">found faster</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 animate-fade-in-up [animation-delay:120ms] sm:text-xl">
            The student-only marketplace for subleases near campus. Browse verified
            listings, message securely, and lock in your next place — all in one spot.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3 animate-fade-in-up [animation-delay:180ms]">
            <Link href="/listings" className="btn-primary btn-lg">
              Browse listings
            </Link>
            <Link href="/listings/new" className="btn-secondary btn-lg">
              Post a sublease
            </Link>
          </div>

          {/* Trust stats */}
          <dl className="mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-3 animate-fade-in-up [animation-delay:240ms] sm:gap-5">
            <Stat value={`${pagination.total}+`} label="Active listings" />
            <Stat value="100%" label="Student verified" />
            <Stat value="$0" label="To post" />
          </dl>
        </div>
      </section>

      {/* ---- How it works ---- */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            How it works
          </h2>
          <p className="mt-3 text-slate-600">
            Three steps to your next place — or your next subletter.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <Step
            n={1}
            color="from-indigo-500 to-indigo-600"
            title="Search your campus"
            body="Filter by location, price, beds, and dates to find subleases that actually fit your timeline."
            icon={<SearchIcon />}
          />
          <Step
            n={2}
            color="from-violet-500 to-violet-600"
            title="Message securely"
            body="Chat with verified students through SubleaseHub — no sketchy listings, no spam."
            icon={<ChatIcon />}
          />
          <Step
            n={3}
            color="from-emerald-500 to-emerald-600"
            title="Move in"
            body="Lock in the dates, sign with the landlord, and you're set for the semester."
            icon={<KeyIcon />}
          />
        </div>
      </section>

      {/* ---- Recent listings ---- */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="mb-7 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Recent listings
            </h2>
            <p className="mt-1 text-sm text-slate-500">Fresh subleases posted by students.</p>
          </div>
          <Link
            href="/listings"
            className="shrink-0 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
          >
            View all →
          </Link>
        </div>

        {listings.length === 0 ? (
          <div className="card grid place-items-center p-16 text-center">
            <p className="text-lg font-semibold text-slate-700">No listings yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Be the first to{" "}
              <Link href="/listings/new" className="font-semibold text-indigo-600 hover:underline">
                post a sublease
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                favorited={favorites.has(listing.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* ---- Closing CTA ---- */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-8 py-14 text-center shadow-xl shadow-indigo-600/20 sm:px-16">
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <h2 className="relative text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Got a place to sublet?
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-indigo-100">
            Post in minutes, reach students at your school, and fill your lease faster — completely free.
          </p>
          <div className="relative mt-8">
            <Link
              href="/listings/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-semibold text-indigo-700 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-50 hover:shadow-xl"
            >
              Post your sublease
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-white/70 bg-white/70 px-3 py-5 shadow-premium backdrop-blur">
      <dt className="gradient-text text-3xl font-extrabold sm:text-4xl lg:text-5xl">{value}</dt>
      <dd className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sm:text-xs">
        {label}
      </dd>
    </div>
  );
}

function Step({
  n,
  color,
  title,
  body,
  icon,
}: {
  n: number;
  color: string;
  title: string;
  body: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="card card-hover relative p-7">
      <div
        className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${color} text-white shadow-md`}
      >
        {icon}
      </div>
      <span className="absolute right-6 top-6 text-5xl font-black text-slate-100">{n}</span>
      <h3 className="mt-5 text-lg font-bold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
    </div>
  );
}

function svgProps() {
  return {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
}
function SearchIcon() {
  return (
    <svg {...svgProps()}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg {...svgProps()}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function KeyIcon() {
  return (
    <svg {...svgProps()}>
      <path d="m15.5 7.5 3 3L22 7l-3-3" />
      <path d="m21 2-9.6 9.6" />
      <circle cx="7.5" cy="15.5" r="5.5" />
    </svg>
  );
}

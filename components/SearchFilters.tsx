"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AMENITIES } from "@/lib/amenities";

export type FilterValues = {
  q?: string;
  location?: string;
  minPrice?: string;
  maxPrice?: string;
  beds?: string;
  startDate?: string;
  endDate?: string;
  amenities?: string[];
};

export default function SearchFilters({ initial }: { initial: FilterValues }) {
  const router = useRouter();
  const [values, setValues] = useState<FilterValues>({
    amenities: [],
    ...initial,
  });

  function set(key: keyof FilterValues) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value }));
  }

  function toggleAmenity(value: string) {
    setValues((v) => {
      const current = v.amenities ?? [];
      return {
        ...v,
        amenities: current.includes(value)
          ? current.filter((a) => a !== value)
          : [...current, value],
      };
    });
  }

  function apply(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(values).forEach(([k, v]) => {
      if (k === "amenities") {
        if (Array.isArray(v) && v.length) params.set("amenities", v.join(","));
      } else if (v && String(v).trim() !== "") {
        params.set(k, String(v));
      }
    });
    router.push(`/listings?${params.toString()}`);
  }

  function reset() {
    setValues({ amenities: [] });
    router.push("/listings");
  }

  const selected = values.amenities ?? [];

  const activeCount =
    (values.q ? 1 : 0) +
    (values.location ? 1 : 0) +
    (values.minPrice ? 1 : 0) +
    (values.maxPrice ? 1 : 0) +
    (values.beds ? 1 : 0) +
    (values.startDate ? 1 : 0) +
    (values.endDate ? 1 : 0) +
    selected.length;

  return (
    <form onSubmit={apply} className="card space-y-4 p-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <FilterIcon />
          Filters
          {activeCount > 0 && <span className="badge-indigo">{activeCount}</span>}
        </h2>
        <button
          type="button"
          onClick={reset}
          className="text-xs font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
        >
          Clear all
        </button>
      </div>
      <div>
        <label className="label">Search</label>
        <input
          className="input"
          placeholder="Keywords, title, area…"
          value={values.q ?? ""}
          onChange={set("q")}
        />
      </div>
      <div>
        <label className="label">Location</label>
        <input
          className="input"
          placeholder="City or neighborhood"
          value={values.location ?? ""}
          onChange={set("location")}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Min $/mo</label>
          <input type="number" min="0" inputMode="numeric" className="input" value={values.minPrice ?? ""} onChange={set("minPrice")} />
        </div>
        <div>
          <label className="label">Max $/mo</label>
          <input type="number" min="0" inputMode="numeric" className="input" value={values.maxPrice ?? ""} onChange={set("maxPrice")} />
        </div>
      </div>
      <div>
        <label className="label">Min beds</label>
        <input type="number" min="0" inputMode="numeric" className="input" value={values.beds ?? ""} onChange={set("beds")} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Available from</label>
          <input type="date" className="input" value={values.startDate ?? ""} onChange={set("startDate")} />
        </div>
        <div>
          <label className="label">Until</label>
          <input type="date" className="input" value={values.endDate ?? ""} onChange={set("endDate")} />
        </div>
      </div>

      <div>
        <span className="label">Amenities</span>
        <div className="space-y-1.5">
          {AMENITIES.map((a) => {
            const checked = selected.includes(a.value);
            return (
              <label
                key={a.value}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  checked
                    ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-indigo-600"
                  checked={checked}
                  onChange={() => toggleAmenity(a.value)}
                />
                {a.label}
              </label>
            );
          })}
        </div>
      </div>

      <button type="submit" className="btn-primary w-full">
        Apply filters
      </button>
    </form>
  );
}

function FilterIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-indigo-500"
    >
      <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
    </svg>
  );
}

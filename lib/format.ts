// Formatting helpers shared across the UI.

const dollarsFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** Cents (integer) -> "$1,200" style string. */
export function formatPriceFromCents(cents: number): string {
  return dollarsFmt.format(cents / 100);
}

const dateFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatDate(value: Date | string): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return dateFmt.format(d);
}

export function formatDateRange(
  start: Date | string,
  end: Date | string
): string {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

/** Whole days from now until `value` (negative if already past). */
export function daysUntil(value: Date | string): number {
  const d = typeof value === "string" ? new Date(value) : value;
  return Math.ceil((d.getTime() - Date.now()) / 86_400_000);
}

/** "2 weeks ago" style relative time for message timestamps. */
export function timeAgo(value: Date | string): string {
  const d = typeof value === "string" ? new Date(value) : value;
  const seconds = Math.round((Date.now() - d.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });

  const divisions: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.34524, "week"],
    [12, "month"],
    [Number.POSITIVE_INFINITY, "year"],
  ];

  let duration = seconds;
  for (const [amount, unit] of divisions) {
    if (Math.abs(duration) < amount) {
      return rtf.format(-Math.round(duration), unit);
    }
    duration /= amount;
  }
  return rtf.format(-Math.round(duration), "year");
}

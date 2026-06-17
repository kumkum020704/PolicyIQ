/** Formatting helpers shared across the UI. */

/** Compact INR formatter, e.g. 1500000 -> "₹15L", 10000000 -> "₹1Cr". */
export function formatINRCompact(value: number): string {
  if (value >= 10000000) {
    const cr = value / 10000000;
    return `₹${trim(cr)}Cr`;
  }
  if (value >= 100000) {
    const lakh = value / 100000;
    return `₹${trim(lakh)}L`;
  }
  if (value >= 1000) {
    const k = value / 1000;
    return `₹${trim(k)}K`;
  }
  return `₹${value}`;
}

/** Full INR formatter with Indian digit grouping, e.g. 1180 -> "₹1,180". */
export function formatINR(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}

function trim(n: number): string {
  // Drop trailing ".0" but keep one decimal for fractional values.
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/** Concatenate class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

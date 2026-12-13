const LOCALE = "en";

export function formatMonth(isoDate: string): string {
  return Temporal.PlainDate.from(isoDate).toLocaleString(LOCALE, {
    year: "numeric",
    month: "short",
  });
}

export function formatPeriod(
  start?: string | null,
  end?: string | null
): string {
  if (!start) return "";
  return `${formatMonth(start)} – ${end ? formatMonth(end) : "present"}`;
}

export function formatYear(isoDate: string): string {
  return String(Temporal.PlainDate.from(isoDate).year);
}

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

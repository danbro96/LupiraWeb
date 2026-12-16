const step = (hours: number) => (hours < 100 ? 5 : hours < 1000 ? 50 : 100);

export function formatHours(hours: number): string {
  const rounded = Math.max(step(hours), Math.round(hours / step(hours)) * step(hours));
  return `~${rounded.toLocaleString("en")} h`;
}

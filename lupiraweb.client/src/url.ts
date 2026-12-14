export type SearchParams = Record<string, string | string[] | undefined>;

export const firstParam = (value: string | string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : value) ?? "";

export const listParam = (value: string | string[] | undefined): string[] =>
  firstParam(value).split(",").filter(Boolean);

export const oneOf = <T extends string>(allowed: readonly T[], values: string[]): T[] =>
  values.filter((v): v is T => (allowed as readonly string[]).includes(v));

export const toQuery = (pairs: [string, string[]][]): string =>
  pairs
    .filter(([, values]) => values.length > 0)
    .map(([key, values]) => `${key}=${values.map(encodeURIComponent).join(",")}`)
    .join("&");

// replaceState, not router.replace: filtering is in-memory, so no server round trip or history entry.
export function replaceQuery(query: string): void {
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

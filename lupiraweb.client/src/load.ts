import { unstable_rethrow } from "next/navigation";

export async function loadOr<T>(what: string, load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load();
  } catch (err) {
    unstable_rethrow(err);
    console.error(`${what} fetch failed`, err);
    return fallback;
  }
}

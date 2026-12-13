export const dynamic = "force-dynamic";

export async function GET() {
  const base = process.env.API_BASE_URL ?? "http://localhost:5188";
  const ready = await fetch(`${base}/readyz`, {
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  }).then(
    (res) => res.ok,
    () => false,
  );
  return new Response(ready ? "Healthy" : "Unhealthy", {
    status: ready ? 200 : 503,
  });
}

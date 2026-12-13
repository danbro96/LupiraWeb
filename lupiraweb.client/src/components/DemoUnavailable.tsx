import Link from "@/src/components/Link";

export default function DemoUnavailable({ title }: { title: string }) {
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <Link href="/demos" className="text-sm">
        ← Demos
      </Link>
      <h2 className="text-3xl font-semibold tracking-tight text-gray-100">
        {title}
      </h2>
      <p className="text-slate-400">This demo is offline right now.</p>
    </article>
  );
}

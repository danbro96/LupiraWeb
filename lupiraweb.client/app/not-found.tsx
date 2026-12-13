import Link from "@/src/components/Link";

export default function NotFound() {
  return (
    <section className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-4">
      <h1 className="font-mono text-5xl font-semibold text-fg">404</h1>
      <p className="text-fg-subtle">Page not found</p>
      <Link href="/">Go back home</Link>
    </section>
  );
}

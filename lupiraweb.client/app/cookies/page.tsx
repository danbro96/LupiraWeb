import type { Metadata } from "next";
import PageHeader from "@/src/components/PageHeader";

export const metadata: Metadata = {
  title: "Cookies",
};

export default function CookiesPage() {
  return (
    <section className="space-y-4">
      <PageHeader title="Cookies" />
      <p className="text-fg-muted">
        This site does not use cookies, analytics, trackers, or third-party
        embeds.
      </p>
    </section>
  );
}

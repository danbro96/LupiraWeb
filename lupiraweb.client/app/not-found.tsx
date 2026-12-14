import NextLink from "next/link";
import PageHeader from "@/src/components/PageHeader";
import Sheet from "@/src/components/Sheet";
import { buttonClass, card } from "@/src/components/ui";

export default function NotFound() {
  return (
    <>
      <PageHeader title="404" />
      <Sheet>
        <section className={`${card} mx-auto flex w-full max-w-md flex-col items-center gap-4 p-10 text-center`}>
          <p className="text-lg text-fg-muted">Page not found</p>
          <NextLink href="/" className={buttonClass("primary")}>
            Go back home
          </NextLink>
        </section>
      </Sheet>
    </>
  );
}

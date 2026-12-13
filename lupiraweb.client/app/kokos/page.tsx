import type { Metadata } from "next";
import ImageCard from "@/src/components/ImageCard";
import PageHeader from "@/src/components/PageHeader";

export const metadata: Metadata = {
  title: "Kokos",
};

export default function KokosPage() {
  const images = Array.from({ length: 8 }, (_, i) => `kokos_${i + 1}.jpg`);

  return (
    <section className="space-y-6">
      <PageHeader title="Kokos" intro="The most important part." />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((image, index) => (
          <ImageCard
            key={index}
            src={`/kokos/${image}`}
            alt={`Kokos ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

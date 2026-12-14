import type { Metadata } from "next";
import ImageCard from "@/src/components/ImageCard";
import PageHeader from "@/src/components/PageHeader";
import Sheet from "@/src/components/Sheet";

export const metadata: Metadata = {
  title: "Kokos",
};

export default function KokosPage() {
  const images = Array.from({ length: 8 }, (_, i) => `kokos_${i + 1}.jpg`);

  return (
    <>
      <PageHeader title="Kokos" intro="The most important part." />

      <Sheet>
        <div className="grid auto-rows-[10rem] grid-cols-2 gap-4 md:auto-rows-[13.75rem] md:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <div key={index} className={index === 0 ? "col-span-2 row-span-2" : index === images.length - 1 ? "col-span-2" : ""}>
              <ImageCard src={`/kokos/${image}`} alt={`Kokos ${index + 1}`} />
            </div>
          ))}
        </div>
      </Sheet>
    </>
  );
}

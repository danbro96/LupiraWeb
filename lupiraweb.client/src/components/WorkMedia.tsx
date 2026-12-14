import Image from "next/image";
import type { WorkMediaDto } from "@/src/api/models";

export type WorkMediaProps = {
  media: WorkMediaDto;
  className?: string;
  fit?: "cover" | "natural";
};

export default function WorkMedia({
  media,
  className = "",
  fit = "cover",
}: WorkMediaProps): React.ReactElement {
  if (media.mimeType.startsWith("video/")) {
    return (
      <video
        src={media.url}
        controls
        aria-label={media.altText}
        className={`w-full ${className}`}
      />
    );
  }
  return (
    <Image
      src={media.url}
      alt={media.altText}
      width={media.width ?? 1200}
      height={media.height ?? 675}
      // Presigned URLs rotate, so the optimizer's URL-keyed cache would only churn.
      unoptimized
      className={`${fit === "cover" ? "w-full object-cover" : "h-auto w-auto max-w-full"} ${className}`}
    />
  );
}

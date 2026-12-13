import type { WorkItemDto } from "@/src/api/models";
import WorkMedia from "./WorkMedia";

export type WorkPreviewProps = {
  work: WorkItemDto;
  className?: string;
};

export default function WorkPreview({
  work,
  className = "",
}: WorkPreviewProps): React.ReactElement | null {
  if (work.clip) {
    return (
      <video
        src={work.clip.url}
        poster={work.thumbnail?.url}
        aria-label={work.clip.altText}
        autoPlay
        muted
        loop
        playsInline
        className={`w-full rounded-lg object-cover ${className}`}
      />
    );
  }
  return work.thumbnail ? <WorkMedia media={work.thumbnail} className={className} /> : null;
}

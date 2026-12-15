import type { WorkMediaDto } from "@/src/api/models";

export const isPortrait = (media: WorkMediaDto): boolean =>
  !media.mimeType.startsWith("video/") && !!media.width && !!media.height && media.height > media.width;

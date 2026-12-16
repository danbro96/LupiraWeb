import type { ProjectAudience } from "@/src/api/models";

export const AUDIENCE_LABEL: Record<ProjectAudience, string> = {
  Internal: "Internal tool",
  Customers: "Customers",
  Public: "Public",
  Personal: "Personal",
};

export function formatTeam(size: number): string {
  return size === 1 ? "1 person" : `${size} people`;
}

import type { TitleEpochDto } from "@/src/api/models";

type Role = { title?: string | null; titles?: TitleEpochDto[]; institution: string };

export const roleAt = ({ title, titles = [], institution }: Role) => {
  const history = [...titles]
    .sort((a, b) => a.from.localeCompare(b.from))
    .map((t) => t.text)
    .filter(Boolean);
  const role = history.length > 0 ? history.join(" → ") : title;
  return role ? `${role} — ${institution}` : institution;
};

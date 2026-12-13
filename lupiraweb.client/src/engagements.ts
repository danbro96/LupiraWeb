export const roleAt = ({ title, institution }: { title?: string | null; institution: string }) =>
  title ? `${title} — ${institution}` : institution;

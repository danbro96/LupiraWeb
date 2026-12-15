export type OrgGlyphProps = {
  study?: boolean;
  small?: boolean;
};

export default function OrgGlyph({ study = false, small = false }: OrgGlyphProps): React.ReactElement {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${
        small ? "size-7" : "size-9"
      } ${study ? "bg-fg-muted text-surface" : "bg-accent text-on-accent"}`}
    >
      <svg
        data-glyph={study ? "study" : "work"}
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={small ? "size-4" : "size-5"}
      >
        {study ? (
          <>
            <path d="M2 9l10-5 10 5-10 5z" />
            <path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6" />
          </>
        ) : (
          <>
            <rect x="3" y="7" width="18" height="13" rx="2" />
            <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" />
          </>
        )}
      </svg>
    </span>
  );
}

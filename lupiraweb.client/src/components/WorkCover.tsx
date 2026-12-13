export default function WorkCover(): React.ReactElement {
  return (
    <div aria-hidden="true" className="relative aspect-video overflow-hidden bg-data-2">
      <svg viewBox="0 0 100 100" className="absolute -top-4 -right-5 h-36 w-36 fill-accent/30">
        <path
          fillRule="evenodd"
          d="M16 26 L34 6 L50 26 L66 6 L84 26 L84 56 L50 92 L16 56 Z M34 36 L50 28 L66 36 L50 56 Z"
        />
      </svg>
      <span className="absolute bottom-4 left-4 h-2.5 w-2.5 rounded-full bg-signature" />
    </div>
  );
}

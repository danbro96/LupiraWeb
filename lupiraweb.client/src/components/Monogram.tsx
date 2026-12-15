export type MonogramProps = {
  name: string;
  study?: boolean;
  small?: boolean;
};

export default function Monogram({ name, study = false, small = false }: MonogramProps): React.ReactElement {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${
        small ? "size-7 text-xs" : "size-9 text-base"
      } ${study ? "bg-fg-muted text-surface" : "bg-accent text-on-accent"}`}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

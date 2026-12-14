const tones = {
  neutral: "border border-line-strong text-fg-muted",
  success: "bg-success/12 text-success",
  signature: "border border-signature/50 text-signature",
  danger: "bg-danger/12 text-danger",
};

export type ChipProps = {
  tone?: keyof typeof tones;
  dot?: boolean;
  children: React.ReactNode;
};

export default function Chip({ tone = "neutral", dot = false, children }: ChipProps): React.ReactElement {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 tabular-nums text-[11px] leading-4 ${tones[tone]}`}
    >
      {dot && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

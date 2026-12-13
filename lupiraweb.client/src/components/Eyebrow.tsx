export type EyebrowProps = {
  as?: "p" | "h2" | "h3";
  id?: string;
  className?: string;
  children: React.ReactNode;
};

export default function Eyebrow({
  as: Tag = "p",
  id,
  className = "",
  children,
}: EyebrowProps): React.ReactElement {
  return (
    <Tag id={id} className={`font-mono text-xs uppercase tracking-[0.12em] text-link ${className}`}>
      {children}
    </Tag>
  );
}

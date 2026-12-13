import type { Maturity } from "@/src/api/models";
import { maturityLevel } from "@/src/skills";

const DOTS = 5;

export default function MaturityDots({
  maturity,
}: {
  maturity: Maturity;
}): React.ReactElement {
  const level = maturityLevel(maturity);
  return (
    <span role="img" aria-label={maturity} title={maturity} className="inline-flex gap-1">
      {Array.from({ length: DOTS }, (_, i) => (
        <span
          key={i}
          className={`h-2 w-2 rounded-full ${i <= level ? "bg-teal-400" : "bg-slate-700"}`}
        />
      ))}
    </span>
  );
}

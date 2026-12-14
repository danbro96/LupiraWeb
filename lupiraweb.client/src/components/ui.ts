export const card = "rounded-xl border border-line bg-surface";

export const cardLink = `${card} transition-colors hover:border-accent`;

const buttonVariants = {
  primary: "bg-accent text-on-accent hover:bg-link",
  secondary: "border border-line-strong text-fg hover:border-accent",
};

export type ButtonVariant = keyof typeof buttonVariants;

export const buttonClass = (variant: ButtonVariant = "primary") =>
  `inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]}`;

export const field =
  "w-full rounded-md border border-line bg-canvas p-3 text-fg focus:border-accent focus:outline-none";

export const fieldLabel = "font-mono text-xs uppercase tracking-[0.12em] text-fg-subtle";

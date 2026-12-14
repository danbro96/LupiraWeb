export const card = "rounded-2xl border border-line bg-surface shadow-card";

export const cardLink = `${card} transition hover:-translate-y-0.5 hover:shadow-float`;

const buttonVariants = {
  primary: "bg-fg text-surface hover:bg-fg-muted",
  secondary: "border border-line-strong bg-surface text-fg hover:border-fg",
};

export type ButtonVariant = keyof typeof buttonVariants;

export const buttonClass = (variant: ButtonVariant = "primary") =>
  `inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]}`;

export const field =
  "w-full rounded-xl border border-line bg-surface p-3 text-fg focus:border-accent focus:outline-none";

export const fieldLabel = "text-sm font-medium text-fg-muted";

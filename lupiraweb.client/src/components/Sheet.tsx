export default function Sheet({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <div className="mx-[calc(50%-50vw)] mt-12 -mb-10 grow rounded-t-[44px] bg-surface-raised">
      <div className="mx-auto max-w-5xl space-y-10 px-6 py-12">{children}</div>
    </div>
  );
}

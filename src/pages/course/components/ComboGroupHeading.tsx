export function ComboGroupHeading({ label }: { label: string }) {
  return (
    <h3 className="flex items-center gap-2 pt-2 text-xs font-semibold uppercase tracking-wide text-muted">
      {label}
      <span className="h-px flex-1 bg-border/60" />
    </h3>
  );
}

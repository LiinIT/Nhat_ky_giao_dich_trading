interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  tone?: string;
}

export function StatCard({ label, value, hint, tone = 'text-text' }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${tone}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

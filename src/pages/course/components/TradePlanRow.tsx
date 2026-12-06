import type { LucideIcon } from 'lucide-react';

interface TradePlanRowProps {
  Icon: LucideIcon;
  label: string;
  value: string;
  tone: string;
}

export function TradePlanRow({ Icon, label, value, tone }: TradePlanRowProps) {
  return (
    <p className="flex gap-2 text-sm">
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone}`} />
      <span>
        <span className={`font-semibold ${tone}`}>{label}:</span> {value}
      </span>
    </p>
  );
}

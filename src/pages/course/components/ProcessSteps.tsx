import { Route } from 'lucide-react';
import { Card } from '../../../components/Card';
import { TRADING_PROCESS } from '../../../constants/course';

export function ProcessSteps() {
  return (
    <Card title="Quy trình 8 bước cho mỗi lệnh">
      <p className="mb-3 flex items-center gap-1.5 text-sm text-muted">
        <Route className="h-4 w-4 text-accent" /> Làm đúng thứ tự này trước mỗi lệnh — kỷ luật quan trọng hơn setup.
      </p>
      <ol className="space-y-2">
        {TRADING_PROCESS.map((step, index) => (
          <li key={step} className="flex gap-3 rounded-2xl bg-surface-2/50 p-3 text-sm">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-on-accent">{index + 1}</span>
            <span className="leading-relaxed">{step}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

import { CheckCircle2, RotateCcw } from 'lucide-react';
import { i18n } from '../../../i18n';

export function QuizResult({ correct, count }: { correct: number; count: number }) {
  const isPassed = correct === count;
  const Icon = isPassed ? CheckCircle2 : RotateCcw;
  return (
    <div className="flex flex-col items-center py-4 text-center">
      <Icon className={`mb-3 h-12 w-12 ${isPassed ? 'text-profit' : 'text-loss'}`} />
      <p className="text-lg font-semibold">{i18n.t('guide.quizResult', { correct, count })}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{isPassed ? i18n.t('guide.quizPassed') : i18n.t('guide.quizWrong')}</p>
    </div>
  );
}

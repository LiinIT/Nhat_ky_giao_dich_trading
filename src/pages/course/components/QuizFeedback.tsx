import { CheckCircle2, XCircle } from 'lucide-react';
import { i18n } from '../../../i18n';

export function QuizFeedback({ isCorrect, answer }: { isCorrect: boolean; answer: string }) {
  const Icon = isCorrect ? CheckCircle2 : XCircle;
  return (
    <p className={`mt-3 flex items-start gap-1.5 rounded-xl p-2.5 text-sm ${isCorrect ? 'bg-profit/10 text-profit' : 'bg-loss/10 text-loss'}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{isCorrect ? i18n.t('guide.quizCorrect') : i18n.t('guide.quizIncorrect', { answer })}</span>
    </p>
  );
}

import { CheckCircle2, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../../../utils/courseQuiz';
import { i18n } from '../../../i18n';

interface QuizQuestionSlideProps {
  question: QuizQuestion;
  pickedIndex: number | undefined;
  isChecked: boolean;
  onPick: (optionIndex: number) => void;
}

function optionTone(isChecked: boolean, isAnswer: boolean, isPicked: boolean): string {
  if (isChecked && isAnswer) return 'bg-profit/15 ring-profit';
  if (isChecked && isPicked) return 'bg-loss/15 ring-loss';
  if (isPicked) return 'bg-accent/15 ring-accent';
  return 'bg-surface-2/60 ring-border/50 hover:ring-accent/40';
}

export function QuizQuestionSlide({ question, pickedIndex, isChecked, onPick }: QuizQuestionSlideProps) {
  const isCorrect = pickedIndex === question.answerIndex;
  return (
    <div>
      <p className="mb-3 text-sm font-medium leading-relaxed">{question.prompt}</p>
      <div className="grid gap-2" role="radiogroup">
        {question.options.map((option, optionIndex) => {
          const isPicked = pickedIndex === optionIndex;
          const isAnswer = optionIndex === question.answerIndex;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={isPicked}
              disabled={isChecked}
              onClick={() => onPick(optionIndex)}
              className={`flex items-start gap-2 rounded-xl px-3 py-2 text-left text-sm ring-1 transition-colors ${optionTone(isChecked, isAnswer, isPicked)}`}
            >
              {isChecked && isAnswer && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-profit" />}
              {isChecked && isPicked && !isAnswer && <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-loss" />}
              <span>{option}</span>
            </button>
          );
        })}
      </div>
      {isChecked && (
        <p className={`mt-3 text-sm font-medium ${isCorrect ? 'text-profit' : 'text-loss'}`}>
          {isCorrect ? i18n.t('guide.quizCorrect') : i18n.t('guide.quizIncorrect')}
        </p>
      )}
    </div>
  );
}

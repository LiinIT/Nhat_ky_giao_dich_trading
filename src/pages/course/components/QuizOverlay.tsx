import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Modal } from '../../../components/Modal';
import { log } from '../../../lib/logger';
import type { Concept, CourseModule } from '../../../types/course';
import { buildLessonQuiz, type QuizPrompts } from '../../../utils/courseQuiz';
import { i18n } from '../../../i18n';

interface QuizOverlayProps {
  concept: Concept;
  modules: CourseModule[];
  onPass: () => void;
  onReview: () => void;
  onClose: () => void;
}

const PROMPTS: QuizPrompts = {
  whichLesson: (summary) => i18n.t('guide.quizWhichLesson', { summary }),
  whichSign: (name) => i18n.t('guide.quizWhichSign', { name }),
};

function optionTone(isChecked: boolean, isAnswer: boolean, isPicked: boolean): string {
  if (isChecked && isAnswer) return 'bg-profit/15 ring-profit text-text';
  if (isChecked && isPicked) return 'bg-loss/15 ring-loss text-text';
  if (isPicked) return 'bg-accent/15 ring-accent';
  return 'bg-surface-2/60 ring-border/50 hover:ring-accent/40';
}

export function QuizOverlay({ concept, modules, onPass, onReview, onClose }: QuizOverlayProps) {
  const [attempt, setAttempt] = useState(0);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [isChecked, setIsChecked] = useState(false);
  const questions = useMemo(() => buildLessonQuiz(concept, modules, PROMPTS, attempt), [concept, modules, attempt]);
  const hasAnsweredAll = questions.every((question) => picks[question.id] !== undefined);

  const check = () => {
    const isAllCorrect = questions.every((question) => picks[question.id] === question.answerIndex);
    log.i(`[QuizOverlay] check id=${concept.id} attempt=${attempt} correct=${isAllCorrect}`);
    if (isAllCorrect) {
      onPass();
      return;
    }
    setIsChecked(true);
  };

  const retry = () => {
    setAttempt((value) => value + 1);
    setPicks({});
    setIsChecked(false);
  };

  const footer = isChecked ? (
    <>
      <button type="button" onClick={onReview} className="btn-ghost">{i18n.t('guide.quizReview')}</button>
      <button type="button" onClick={retry} className="btn-primary">{i18n.t('guide.quizRetry')}</button>
    </>
  ) : (
    <button type="button" onClick={check} disabled={!hasAnsweredAll} className="btn-primary disabled:opacity-50">{i18n.t('guide.quizCheck')}</button>
  );

  return (
    <Modal title={i18n.t('guide.quizTitle', { name: concept.name })} onClose={onClose} footer={footer}>
      <p className="mb-4 text-sm text-muted">{i18n.t('guide.quizIntro')}</p>
      <ol className="space-y-5">
        {questions.map((question, questionIndex) => (
          <li key={question.id}>
            <p className="mb-2 text-sm font-medium">{questionIndex + 1}. {question.prompt}</p>
            <div className="grid gap-2" role="radiogroup">
              {question.options.map((option, optionIndex) => {
                const isPicked = picks[question.id] === optionIndex;
                const isAnswer = optionIndex === question.answerIndex;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={isPicked}
                    disabled={isChecked}
                    onClick={() => setPicks((current) => ({ ...current, [question.id]: optionIndex }))}
                    className={`flex items-start gap-2 rounded-xl px-3 py-2 text-left text-sm ring-1 transition-colors ${optionTone(isChecked, isAnswer, isPicked)}`}
                  >
                    {isChecked && isAnswer && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-profit" />}
                    {isChecked && isPicked && !isAnswer && <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-loss" />}
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
      {isChecked && <p className="mt-4 rounded-xl bg-loss/10 p-3 text-sm text-loss">{i18n.t('guide.quizWrong')}</p>}
    </Modal>
  );
}

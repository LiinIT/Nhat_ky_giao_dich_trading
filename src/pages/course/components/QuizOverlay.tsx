import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Modal } from '../../../components/Modal';
import { log } from '../../../lib/logger';
import type { Concept, CourseModule } from '../../../types/course';
import { buildLessonQuiz, isOrderCorrect, shuffledOrder, type QuizPrompts, type QuizQuestion } from '../../../utils/courseQuiz';
import { QuizFeedback } from './QuizFeedback';
import { QuizOrderSlide } from './QuizOrderSlide';
import { QuizChoiceSlide } from './QuizChoiceSlide';
import { i18n } from '../../../i18n';

interface QuizOverlayProps {
  concept: Concept;
  modules: CourseModule[];
  onPass: () => void;
  onReview: () => void;
  onClose: () => void;
}

const PROMPTS: QuizPrompts = {
  chooseLesson: (summary) => i18n.t('guide.quizChooseLesson', { summary }),
  orderSign: (name) => i18n.t('guide.quizOrderSign', { name }),
  orderUse: (name) => i18n.t('guide.quizOrderUse', { name }),
};

function correctAnswerOf(question: QuizQuestion): string {
  return question.kind === 'choice' ? question.options[question.correctIndex] : question.pieces.join(' ');
}

export function QuizOverlay({ concept, modules, onPass, onReview, onClose }: QuizOverlayProps) {
  const questions = useMemo(() => buildLessonQuiz(concept, modules, PROMPTS), [concept, modules]);
  const [step, setStep] = useState(0);
  const [retry, setRetry] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [bankOrder, setBankOrder] = useState<number[]>(() => (questions[0]?.kind === 'order' ? questions[0].shuffled : []));
  const [isChecked, setIsChecked] = useState(false);
  const question = questions[step];
  const isLast = step === questions.length - 1;
  const isCorrect = question.kind === 'choice' ? selectedIndex === question.correctIndex : isOrderCorrect(picked, question.pieces);
  const canCheck = question.kind === 'choice' ? selectedIndex !== null : picked.length === question.pieces.length;

  const resetSlide = (bank: number[]) => {
    setSelectedIndex(null);
    setPicked([]);
    setBankOrder(bank);
    setIsChecked(false);
  };

  const check = () => {
    if (!canCheck || isChecked) return;
    log.d(`[QuizOverlay] check id=${question.id} correct=${isCorrect}`);
    setIsChecked(true);
  };

  const next = () => {
    const target = questions[step + 1];
    setStep(step + 1);
    resetSlide(target.kind === 'order' ? target.shuffled : []);
  };

  const tryAgain = () => {
    log.d(`[QuizOverlay] retry id=${question.id}`);
    setRetry(retry + 1);
    resetSlide(question.kind === 'order' ? shuffledOrder(question.pieces.length) : []);
  };

  const finish = () => {
    log.i(`[QuizOverlay] passed id=${concept.id}`);
    onPass();
  };

  let footer;
  if (!isChecked) footer = <button type="button" onClick={check} disabled={!canCheck} className="btn-primary disabled:opacity-50">{i18n.t('guide.quizCheck')}</button>;
  else if (isCorrect) footer = <button type="button" onClick={isLast ? finish : next} className="btn-primary">{isLast ? i18n.t('guide.quizDone') : i18n.t('guide.quizNext')}</button>;
  else
    footer = (
      <>
        <button type="button" onClick={onReview} className="btn-ghost">{i18n.t('guide.quizReview')}</button>
        <button type="button" onClick={tryAgain} className="btn-primary">{i18n.t('guide.quizTryAgain')}</button>
      </>
    );

  return (
    <Modal title={i18n.t('guide.quizTitle', { name: concept.name })} onClose={onClose} footer={footer}>
      <div className="font-lesson">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex flex-1 gap-1.5">
            {questions.map((item, index) => (
              <span key={item.id} className={`h-1.5 flex-1 rounded-full transition-colors ${index < step ? 'bg-accent' : index === step ? 'bg-accent/50' : 'bg-surface-3'}`} />
            ))}
          </div>
          <span className="shrink-0 text-xs text-muted">{i18n.t('guide.quizProgress', { index: step + 1, count: questions.length })}</span>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={`${step}-${retry}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
            {question.kind === 'choice' ? (
              <QuizChoiceSlide
                questionId={question.id}
                prompt={question.prompt}
                options={question.options}
                correctIndex={question.correctIndex}
                diagram={question.diagram}
                selectedIndex={selectedIndex}
                isChecked={isChecked}
                onSelect={setSelectedIndex}
              />
            ) : (
              <QuizOrderSlide
                prompt={question.prompt}
                pieces={question.pieces}
                bankOrder={bankOrder}
                picked={picked}
                isChecked={isChecked}
                onPick={(pieceIndex) => setPicked([...picked, pieceIndex])}
                onUnpick={(position) => setPicked(picked.filter((_, index) => index !== position))}
              />
            )}
            {isChecked && <QuizFeedback isCorrect={isCorrect} answer={correctAnswerOf(question)} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </Modal>
  );
}

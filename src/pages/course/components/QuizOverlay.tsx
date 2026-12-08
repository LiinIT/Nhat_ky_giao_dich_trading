import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Modal } from '../../../components/Modal';
import { log } from '../../../lib/logger';
import type { Concept } from '../../../types/course';
import { buildLessonQuiz, isOrderCorrect, isTypedAnswerCorrect, shuffledOrder, type QuizPrompts, type QuizQuestion } from '../../../utils/courseQuiz';
import { QuizFeedback } from './QuizFeedback';
import { QuizOrderSlide } from './QuizOrderSlide';
import { QuizTypeSlide } from './QuizTypeSlide';
import { i18n } from '../../../i18n';

interface QuizOverlayProps {
  concept: Concept;
  onPass: () => void;
  onReview: () => void;
  onClose: () => void;
}

const PROMPTS: QuizPrompts = {
  typeLesson: (summary) => i18n.t('guide.quizTypeLesson', { summary }),
  orderSign: (name) => i18n.t('guide.quizOrderSign', { name }),
  orderUse: (name) => i18n.t('guide.quizOrderUse', { name }),
};

const MAX_SHOWN_ANSWERS = 2;

function correctAnswerOf(question: QuizQuestion): string {
  return question.kind === 'type' ? question.answers.slice(0, MAX_SHOWN_ANSWERS).join(' · ') : question.pieces.join(' ');
}

export function QuizOverlay({ concept, onPass, onReview, onClose }: QuizOverlayProps) {
  const questions = useMemo(() => buildLessonQuiz(concept, PROMPTS), [concept]);
  const [step, setStep] = useState(0);
  const [retry, setRetry] = useState(0);
  const [typed, setTyped] = useState('');
  const [picked, setPicked] = useState<number[]>([]);
  const [bankOrder, setBankOrder] = useState<number[]>(() => (questions[0]?.kind === 'order' ? questions[0].shuffled : []));
  const [isChecked, setIsChecked] = useState(false);
  const question = questions[step];
  const isLast = step === questions.length - 1;
  const isCorrect = question.kind === 'type' ? isTypedAnswerCorrect(typed, question.answers) : isOrderCorrect(picked, question.pieces);
  const canCheck = question.kind === 'type' ? typed.trim().length > 0 : picked.length === question.pieces.length;

  const resetSlide = (bank: number[]) => {
    setTyped('');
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
            {question.kind === 'type' ? (
              <QuizTypeSlide prompt={question.prompt} hint={question.hint} diagram={question.diagram} value={typed} isChecked={isChecked} onChange={setTyped} onSubmit={check} />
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

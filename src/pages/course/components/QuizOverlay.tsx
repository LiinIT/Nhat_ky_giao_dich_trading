import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Modal } from "../../../components/Modal";
import { log } from "../../../lib/logger";
import type { Concept, CourseModule } from "../../../types/course";
import { buildLessonQuiz, type QuizPrompts } from "../../../utils/courseQuiz";
import { QuizQuestionSlide } from "./QuizQuestionSlide";
import { QuizResult } from "./QuizResult";
import { i18n } from "../../../i18n";

interface QuizOverlayProps {
  concept: Concept;
  modules: CourseModule[];
  onPass: () => void;
  onReview: () => void;
  onClose: () => void;
}

const PROMPTS: QuizPrompts = {
  whichLesson: (summary) => i18n.t("guide.quizWhichLesson", { summary }),
  whichSign: (name) => i18n.t("guide.quizWhichSign", { name }),
  whichUse: (name) => i18n.t("guide.quizWhichUse", { name }),
};

export function QuizOverlay({
  concept,
  modules,
  onPass,
  onReview,
  onClose,
}: QuizOverlayProps) {
  const [attempt, setAttempt] = useState(0);
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [isChecked, setIsChecked] = useState(false);
  const questions = useMemo(
    () => buildLessonQuiz(concept, modules, PROMPTS, attempt),
    [concept, modules, attempt],
  );
  const question = questions[step];
  const isResult = step >= questions.length;
  const correct = questions.filter(
    (item) => picks[item.id] === item.answerIndex,
  ).length;

  const check = () => {
    log.d(
      `[QuizOverlay] check id=${question.id} correct=${picks[question.id] === question.answerIndex}`,
    );
    setIsChecked(true);
  };

  const next = () => {
    if (step === questions.length - 1)
      log.i(
        `[QuizOverlay] result id=${concept.id} attempt=${attempt} correct=${correct}/${questions.length}`,
      );
    setStep(step + 1);
    setIsChecked(false);
  };

  const retry = () => {
    setAttempt(attempt + 1);
    setStep(0);
    setPicks({});
    setIsChecked(false);
  };

  let footer;
  if (isResult && correct === questions.length)
    footer = (
      <button type="button" onClick={onPass} className="btn-primary">
        {i18n.t("guide.quizContinue")}
      </button>
    );
  else if (isResult)
    footer = (
      <>
        <button type="button" onClick={onReview} className="btn-ghost">
          {i18n.t("guide.quizReview")}
        </button>
        <button type="button" onClick={retry} className="btn-primary">
          {i18n.t("guide.quizRetry")}
        </button>
      </>
    );
  else if (isChecked)
    footer = (
      <button type="button" onClick={next} className="btn-primary">
        {step === questions.length - 1
          ? i18n.t("guide.quizFinish")
          : i18n.t("guide.quizNext")}
      </button>
    );
  else
    footer = (
      <button
        type="button"
        onClick={check}
        disabled={picks[question.id] === undefined}
        className="btn-primary disabled:opacity-50"
      >
        {i18n.t("guide.quizCheck")}
      </button>
    );

  return (
    <Modal
      title={i18n.t("guide.quizTitle", { name: concept.name })}
      onClose={onClose}
      footer={footer}
    >
      <div className="font-lesson">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex flex-1 gap-1.5">
            {questions.map((item, index) => (
              <span
                key={item.id}
                className={`h-1.5 flex-1 rounded-full transition-colors ${index < step || isResult ? "bg-accent" : index === step ? "bg-accent/50" : "bg-surface-3"}`}
              />
            ))}
          </div>
          {!isResult && (
            <span className="shrink-0 text-xs text-muted">
              {i18n.t("guide.quizProgress", {
                index: step + 1,
                count: questions.length,
              })}
            </span>
          )}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${attempt}-${step}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.2 }}
          >
            {isResult ? (
              <QuizResult correct={correct} count={questions.length} />
            ) : (
              <QuizQuestionSlide
                question={question}
                pickedIndex={picks[question.id]}
                isChecked={isChecked}
                onPick={(optionIndex) =>
                  setPicks((current) => ({
                    ...current,
                    [question.id]: optionIndex,
                  }))
                }
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </Modal>
  );
}

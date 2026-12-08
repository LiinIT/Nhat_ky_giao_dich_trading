import type { LessonStatus } from '../../../utils/courseLock';
import { i18n } from '../../../i18n';

export function LessonGate({ status, previousName }: { status: LessonStatus; previousName: string | null }) {
  const name = previousName ?? '';
  if (status === 'quiz') {
    return (
      <p className="mt-0.5 text-sm">
        <span className="text-muted">{i18n.t('guide.lessonQuizGate', { name })}</span>{' '}
        <span className="font-medium text-accent">{i18n.t('guide.startQuiz')} →</span>
      </p>
    );
  }
  return <p className="mt-0.5 text-sm text-muted">{i18n.t('guide.lessonLocked', { name })}</p>;
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Flame } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { PillTabs, type PillTab } from '../../components/PillTabs';
import { LoadingState } from '../../components/StateViews';
import { COMBOS, COURSE_MODULES, COURSE_PARTS, GLOSSARY } from '../../constants/course';
import { useCoursePath } from '../../hooks/useCoursePath';
import { log } from '../../lib/logger';
import { findConceptModule, searchConcepts, searchGlossary } from '../../utils/courseSearch';
import { CombosView } from './components/CombosView';
import { CourseProgress } from './components/CourseProgress';
import { CourseSearchBox } from './components/CourseSearchBox';
import { FullPassForm } from './components/FullPassForm';
import { GlossaryList } from './components/GlossaryList';
import { ProcessSteps } from './components/ProcessSteps';
import { QuizOverlay } from './components/QuizOverlay';
import { TheoryView } from './components/TheoryView';
import { i18n } from '../../i18n';

type Tab = 'theory' | 'combos' | 'process' | 'glossary';

const CONCEPT_BY_ID = new Map(COURSE_MODULES.flatMap((module) => module.concepts.map((concept) => [concept.id, concept] as const)));
const LESSON_IDS = [...CONCEPT_BY_ID.keys()];
const TABS: PillTab<Tab>[] = [
  { value: 'theory', label: i18n.t('guide.theory') },
  { value: 'combos', label: i18n.t('guide.combinedSetups') },
  { value: 'process', label: i18n.t('guide.process') },
  { value: 'glossary', label: i18n.t('guide.glossary') },
];

export function CoursePage() {
  const [tab, setTab] = useState<Tab>('theory');
  const [query, setQuery] = useState('');
  const [activeModuleId, setActiveModuleId] = useState(COURSE_MODULES[0].id);
  const [openConceptId, setOpenConceptId] = useState<string | null>(null);
  const [quizConceptId, setQuizConceptId] = useState<string | null>(null);
  const path = useCoursePath(COURSE_MODULES);
  const [searchParams, setSearchParams] = useSearchParams();
  const hasPlacedLearner = useRef(false);

  const searchMatches = useMemo(() => (tab === 'theory' && query.trim() ? searchConcepts(COURSE_MODULES, query) : null), [tab, query]);
  const glossaryTerms = useMemo(() => searchGlossary(GLOSSARY, query), [query]);
  const completedCount = [...path.completedIds].filter((id) => CONCEPT_BY_ID.has(id)).length;
  const quizConcept = quizConceptId ? CONCEPT_BY_ID.get(quizConceptId) : undefined;

  const showLesson = (conceptId: string) => {
    const moduleId = findConceptModule(COURSE_MODULES, conceptId);
    if (!moduleId) return;
    setQuery('');
    setTab('theory');
    setActiveModuleId(moduleId);
    setOpenConceptId(conceptId);
  };

  const openConcept = (conceptId: string) => {
    log.d(`[course] open concept id=${conceptId} status=${path.statusOf(conceptId)}`);
    showLesson(conceptId);
    if (path.statusOf(conceptId) === 'quiz') setQuizConceptId(path.previousOf(conceptId));
  };

  const toggleConcept = (conceptId: string) => {
    const status = path.statusOf(conceptId);
    if (status === 'locked') return;
    if (status === 'quiz') {
      openConcept(conceptId);
      return;
    }
    setOpenConceptId((current) => (current === conceptId ? null : conceptId));
  };

  const passQuiz = () => {
    if (!quizConceptId) return;
    path.finishLesson(quizConceptId);
    setQuizConceptId(null);
    const nextId = path.nextOf(quizConceptId);
    if (nextId) showLesson(nextId);
  };

  const reviewQuizLesson = () => {
    if (!quizConceptId) return;
    setQuizConceptId(null);
    showLesson(quizConceptId);
  };

  const linkedConceptId = searchParams.get('concept');
  useEffect(() => {
    if (path.isLoading) return;
    if (linkedConceptId) {
      log.i(`[course] open linked concept id=${linkedConceptId}`);
      hasPlacedLearner.current = true;
      openConcept(linkedConceptId);
      setSearchParams({}, { replace: true });
      return;
    }
    if (hasPlacedLearner.current) return;
    hasPlacedLearner.current = true;
    const currentId = LESSON_IDS.find((id) => path.statusOf(id) !== 'done');
    const moduleId = currentId && findConceptModule(COURSE_MODULES, currentId);
    if (moduleId) setActiveModuleId(moduleId);
  }, [linkedConceptId, path.isLoading]);

  const changeTab = (next: Tab) => {
    setTab(next);
    setQuery('');
  };

  return (
    <div className="font-lesson">
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold italic text-accent sm:text-base">
        <Flame className="h-4 w-4 shrink-0" /> {i18n.t('guide.courseSlogan')}
      </p>
      <PageHeader title={i18n.t('guide.course')} subtitle={i18n.t('guide.priceActionSmcIct2')} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <PillTabs tabs={TABS} value={tab} onChange={changeTab} layoutId="course-tab" />
        <CourseProgress learned={completedCount} total={LESSON_IDS.length} />
      </div>
      {path.hasSyncError && <p className="mb-4 text-sm text-loss">{i18n.t('guide.progressSyncFailed')}</p>}
      {(tab === 'theory' || tab === 'glossary') && (
        <div className="mb-4">
          <CourseSearchBox value={query} onChange={setQuery} placeholder={tab === 'theory' ? i18n.t('guide.searchLessonsObFvg') : i18n.t('guide.searchTermsBosSsl')} />
        </div>
      )}
      {path.isLoading && (tab === 'theory' || tab === 'combos') && <LoadingState label={i18n.t('guide.loadingProgress')} />}
      {!path.isLoading && tab === 'theory' && (
        <TheoryView
          modules={COURSE_MODULES}
          parts={COURSE_PARTS}
          activeModuleId={activeModuleId}
          searchMatches={searchMatches}
          openConceptId={openConceptId}
          completedIds={path.completedIds}
          statusOf={path.statusOf}
          previousOf={(conceptId) => CONCEPT_BY_ID.get(path.previousOf(conceptId) ?? '') ?? null}
          hasNext={(conceptId) => path.nextOf(conceptId) !== null}
          onSelectModule={(moduleId) => {
            setActiveModuleId(moduleId);
            setOpenConceptId(null);
          }}
          onToggleConcept={toggleConcept}
          onComplete={(conceptId) => {
            log.d(`[course] done clicked id=${conceptId}`);
            setQuizConceptId(conceptId);
          }}
          onNext={(conceptId) => {
            const nextId = path.nextOf(conceptId);
            if (nextId) openConcept(nextId);
          }}
        />
      )}
      {!path.isLoading && tab === 'combos' && (
        <CombosView combos={COMBOS} lessonOrder={LESSON_IDS} completedIds={path.unlockedIds} lessonName={(id) => CONCEPT_BY_ID.get(id)?.name ?? id} onOpenLesson={openConcept} />
      )}
      {tab === 'process' && <ProcessSteps />}
      {tab === 'glossary' && <GlossaryList terms={glossaryTerms} onOpenConcept={openConcept} />}
      <AnimatePresence>
        {quizConcept && (
          <QuizOverlay
            key={quizConcept.id}
            concept={quizConcept}
            modules={COURSE_MODULES}
            onPass={passQuiz}
            onReview={reviewQuizLesson}
            onClose={() => setQuizConceptId(null)}
          />
        )}
      </AnimatePresence>
      <FullPassForm hasFullPass={path.hasFullPass} onRedeem={path.redeem} onRevoke={path.revoke} />
      <p className="mt-6 text-center text-xs text-muted">{i18n.t('guide.educationalMaterialNotInvestment')}</p>
    </div>
  );
}

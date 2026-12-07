import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { PillTabs, type PillTab } from '../../components/PillTabs';
import { COMBOS, COURSE_MODULES, GLOSSARY } from '../../constants/course';
import { useCourseProgress } from '../../hooks/useCourseProgress';
import { log } from '../../lib/logger';
import { findConceptModule, searchConcepts, searchGlossary } from '../../utils/courseSearch';
import { ComboCard } from './components/ComboCard';
import { ComboTree } from './components/ComboTree';
import { CourseProgress } from './components/CourseProgress';
import { CourseSearchBox } from './components/CourseSearchBox';
import { GlossaryList } from './components/GlossaryList';
import { ProcessSteps } from './components/ProcessSteps';
import { TheoryView } from './components/TheoryView';
import { i18n } from '../../i18n';

type Tab = 'theory' | 'combos' | 'process' | 'glossary';

const TOTAL_CONCEPTS = COURSE_MODULES.reduce((sum, module) => sum + module.concepts.length, 0);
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
  const { learnedIds, toggleLearned, hasSyncError } = useCourseProgress();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchMatches = useMemo(() => (tab === 'theory' && query.trim() ? searchConcepts(COURSE_MODULES, query) : null), [tab, query]);
  const glossaryTerms = useMemo(() => searchGlossary(GLOSSARY, query), [query]);
  const learnedCount = learnedIds.filter((id) => findConceptModule(COURSE_MODULES, id)).length;

  const openConcept = (conceptId: string) => {
    const moduleId = findConceptModule(COURSE_MODULES, conceptId);
    if (!moduleId) return;
    log.d(`[course] open concept id=${conceptId}`);
    setQuery('');
    setTab('theory');
    setActiveModuleId(moduleId);
    setOpenConceptId(conceptId);
  };

  const linkedConceptId = searchParams.get('concept');
  useEffect(() => {
    if (!linkedConceptId) return;
    log.i(`[course] open linked concept id=${linkedConceptId}`);
    openConcept(linkedConceptId);
    setSearchParams({}, { replace: true });
  }, [linkedConceptId]);

  const changeTab = (next: Tab) => {
    setTab(next);
    setQuery('');
  };

  return (
    <>
      <PageHeader title={i18n.t('guide.course')} subtitle={i18n.t('guide.priceActionSmcIct2')} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <PillTabs tabs={TABS} value={tab} onChange={changeTab} layoutId="course-tab" />
        <CourseProgress learned={learnedCount} total={TOTAL_CONCEPTS} />
      </div>
      {hasSyncError && <p className="mb-4 text-sm text-loss">{i18n.t('guide.progressSyncFailed')}</p>}
      {(tab === 'theory' || tab === 'glossary') && (
        <div className="mb-4">
          <CourseSearchBox value={query} onChange={setQuery} placeholder={tab === 'theory' ? i18n.t('guide.searchLessonsObFvg') : i18n.t('guide.searchTermsBosSsl')} />
        </div>
      )}
      {tab === 'theory' && (
        <TheoryView
          modules={COURSE_MODULES}
          activeModuleId={activeModuleId}
          searchMatches={searchMatches}
          openConceptId={openConceptId}
          learnedIds={learnedIds}
          onSelectModule={(moduleId) => {
            setActiveModuleId(moduleId);
            setOpenConceptId(null);
          }}
          onToggleConcept={(conceptId) => setOpenConceptId((current) => (current === conceptId ? null : conceptId))}
          onToggleLearned={toggleLearned}
        />
      )}
      {tab === 'combos' && (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="min-w-0 space-y-4">
            <p className="text-sm text-muted">{i18n.t('guide.combineSeveralConceptsInto')}</p>
            {COMBOS.map((combo) => (
              <ComboCard key={combo.id} combo={combo} />
            ))}
          </div>
          <ComboTree combos={COMBOS} />
        </div>
      )}
      {tab === 'process' && <ProcessSteps />}
      {tab === 'glossary' && <GlossaryList terms={glossaryTerms} onOpenConcept={openConcept} />}
      <p className="mt-6 text-center text-xs text-muted">{i18n.t('guide.educationalMaterialNotInvestment')}</p>
    </>
  );
}

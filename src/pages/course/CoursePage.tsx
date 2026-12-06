import { useMemo, useState } from 'react';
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

type Tab = 'theory' | 'combos' | 'process' | 'glossary';

const TOTAL_CONCEPTS = COURSE_MODULES.reduce((sum, module) => sum + module.concepts.length, 0);
const TABS: PillTab<Tab>[] = [
  { value: 'theory', label: 'Lý thuyết' },
  { value: 'combos', label: 'Mô hình kết hợp' },
  { value: 'process', label: 'Quy trình' },
  { value: 'glossary', label: 'Thuật ngữ' },
];

export function CoursePage() {
  const [tab, setTab] = useState<Tab>('theory');
  const [query, setQuery] = useState('');
  const [activeModuleId, setActiveModuleId] = useState(COURSE_MODULES[0].id);
  const [openConceptId, setOpenConceptId] = useState<string | null>(null);
  const { learnedIds, toggleLearned } = useCourseProgress();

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

  const changeTab = (next: Tab) => {
    setTab(next);
    setQuery('');
  };

  return (
    <>
      <PageHeader title="Khóa học" subtitle="Price Action · SMC · ICT · Wyckoff — giải thích bằng lời đơn giản, có hình minh hoạ và ví dụ" />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <PillTabs tabs={TABS} value={tab} onChange={changeTab} layoutId="course-tab" />
        <CourseProgress learned={learnedCount} total={TOTAL_CONCEPTS} />
      </div>
      {(tab === 'theory' || tab === 'glossary') && (
        <div className="mb-4">
          <CourseSearchBox value={query} onChange={setQuery} placeholder={tab === 'theory' ? 'Tìm bài học: OB, FVG, thanh khoản…' : 'Tìm thuật ngữ: BOS, SSL, CE…'} />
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
            <p className="text-sm text-muted">Ghép nhiều khái niệm thành một kế hoạch vào lệnh hoàn chỉnh. Nên hiểu phần Lý thuyết trước. Rê chuột (hoặc chạm) vào nhãn trên chart để xem giải thích thuật ngữ.</p>
            {COMBOS.map((combo) => (
              <ComboCard key={combo.id} combo={combo} />
            ))}
          </div>
          <ComboTree combos={COMBOS} />
        </div>
      )}
      {tab === 'process' && <ProcessSteps />}
      {tab === 'glossary' && <GlossaryList terms={glossaryTerms} onOpenConcept={openConcept} />}
      <p className="mt-6 text-center text-xs text-muted">Kiến thức để học tập, không phải lời khuyên đầu tư. Hãy luyện trên tài khoản demo trước khi dùng tiền thật.</p>
    </>
  );
}

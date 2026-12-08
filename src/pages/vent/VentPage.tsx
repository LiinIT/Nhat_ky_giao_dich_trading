import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { PageHeader } from '../../components/PageHeader';
import { useAccessStatus } from '../../hooks/useSecurity';
import { useVentDraft } from '../../hooks/useVentDraft';
import { log } from '../../lib/logger';
import { EmotionFilter } from './components/EmotionFilter';
import { VentAbout } from './components/VentAbout';
import { VentComposerModal } from './components/VentComposerModal';
import { VentCreateBar } from './components/VentCreateBar';
import { VentFeed } from './components/VentFeed';
import { VentLetterCard } from './components/VentLetterCard';
import { VentNotice } from './components/VentNotice';
import { i18n } from '../../i18n';

export function VentPage() {
  const { data: access } = useAccessStatus();
  const [emotion, setEmotion] = useState<string | null>(null);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const { draft, updateDraft, resetDraft } = useVentDraft();

  const openComposer = () => {
    log.d('[VentPage] open composer');
    setIsComposerOpen(true);
  };

  const handlePosted = () => {
    resetDraft();
    setIsComposerOpen(false);
  };

  return (
    <>
      <PageHeader title={i18n.t('social.ventCorner')} subtitle={i18n.t('social.winLoseWriteDown')} />
      <VentAbout />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <VentCreateBar draftContent={draft.content} onOpen={openComposer} />
          <EmotionFilter value={emotion} onChange={setEmotion} />
          <VentFeed emotion={emotion} canModerate={Boolean(access?.is_admin)} />
        </div>
        <aside className="lg:sticky lg:top-4 lg:self-start">
          <VentNotice />
          <VentLetterCard />
        </aside>
      </div>
      <AnimatePresence>
        {isComposerOpen && <VentComposerModal draft={draft} onChange={updateDraft} onPosted={handlePosted} onClose={() => setIsComposerOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

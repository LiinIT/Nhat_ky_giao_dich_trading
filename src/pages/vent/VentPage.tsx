import { useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { useAccessStatus } from '../../hooks/useSecurity';
import { EmotionFilter } from './components/EmotionFilter';
import { VentAbout } from './components/VentAbout';
import { VentComposer } from './components/VentComposer';
import { VentFeed } from './components/VentFeed';
import { VentNotice } from './components/VentNotice';

export function VentPage() {
  const { data: access } = useAccessStatus();
  const [emotion, setEmotion] = useState<string | null>(null);

  return (
    <>
      <PageHeader title="Góc trải lòng" subtitle="Thắng hay thua, viết ra cho nhẹ lòng. Mọi người cùng đọc, cùng hiểu nhau hơn." />
      <VentAbout />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          <VentComposer />
          <VentNotice />
        </div>
        <div className="min-w-0 space-y-3">
          <EmotionFilter value={emotion} onChange={setEmotion} />
          <VentFeed emotion={emotion} canModerate={Boolean(access?.is_admin)} />
        </div>
      </div>
    </>
  );
}

import { BookOpen, Database, FileCode2, Keyboard, LayoutGrid, Rocket, ShieldAlert } from 'lucide-react';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { SUPPORT_EMAIL, SUPPORT_ZALO, SUPPORT_ZALO_URL } from '../../constants/support';
import { Card } from '../../components/Card';
import { GuideCard } from './components/GuideCard';
import { DATA_SOURCES, DISCLAIMER, MT5_IMPORT, PAGE_GUIDES, QUICK_START, SHORTCUTS } from './guideContent';
import { i18n } from '../../i18n';

const SCROLL_DELAY_MS = 350;

export function GuidePage() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const timer = window.setTimeout(
      () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }),
      SCROLL_DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  return (
    <>
      <PageHeader title={i18n.t('guide.userGuide')} subtitle={i18n.t('guide.howUseEachPage')} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <GuideCard title={QUICK_START.title} Icon={Rocket} items={QUICK_START.items} ordered />
        <GuideCard title={MT5_IMPORT.title} Icon={FileCode2} items={MT5_IMPORT.items} ordered />
      </div>

      <h2 className="mb-3 mt-6 flex items-center gap-2 text-base font-semibold">
        <LayoutGrid className="h-4 w-4 text-accent" /> {i18n.t('guide.pages')}
      </h2>
      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PAGE_GUIDES.map((section) => (
          <GuideCard key={section.id} title={section.title} Icon={BookOpen} items={section.items} />
        ))}
      </div>

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
        <GuideCard title={DATA_SOURCES.title} Icon={Database} items={DATA_SOURCES.items} />
        <GuideCard title={i18n.t('guide.keyboardShortcuts')} Icon={Keyboard}>
          <ul className="space-y-2 text-sm">
            {SHORTCUTS.map(([keys, action]) => (
              <li key={keys} className="flex items-center gap-3">
                <kbd className="min-w-14 rounded-lg bg-surface-3 px-2 py-1 text-center font-mono text-xs">{keys}</kbd>
                <span className="text-text/85">{action}</span>
              </li>
            ))}
          </ul>
        </GuideCard>
      </div>

      <section id="disclaimer" className="mt-6 scroll-mt-24">
        <Card className="ring-1 ring-warn/40">
          <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-warn">
            <ShieldAlert className="h-5 w-5" /> {i18n.t('guide.disclaimer')}
          </h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-text/85">
            {DISCLAIMER.map((paragraph) => <li key={paragraph}>{paragraph}</li>)}
          </ol>
          <p className="mt-4 text-sm text-muted">
            {i18n.t('guide.support')} <a className="text-accent hover:underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> · Zalo{' '}
            <a className="text-accent hover:underline" href={SUPPORT_ZALO_URL} target="_blank" rel="noreferrer">{SUPPORT_ZALO}</a>
          </p>
        </Card>
      </section>
    </>
  );
}

import { useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { useAiUnlock } from '../../../hooks/aiUnlock';
import { i18n } from '../../../i18n';

const SKELETON_LINES = ['w-2/3', 'w-full', 'w-5/6', 'w-full', 'w-3/4', 'w-1/2', 'w-full', 'w-4/5'];

function LockedPlaceholder() {
  return (
    <div className="rounded-3xl bg-surface/80 p-5 ring-1 ring-white/[0.04]" aria-hidden>
      <div className="mb-5 h-4 w-40 rounded-full bg-surface-3" />
      <div className="space-y-3 blur-[3px]">
        {SKELETON_LINES.map((width, index) => (
          <div key={index} className={`h-3 rounded-full bg-surface-3 ${width}`} />
        ))}
        <div className="h-20 rounded-2xl bg-surface-2" />
        <div className="h-20 rounded-2xl bg-surface-2" />
      </div>
    </div>
  );
}

export function AiLockOverlay({ children }: { children: ReactNode }) {
  const { isUnlocked, unlock } = useAiUnlock();
  const [passphrase, setPassphrase] = useState('');
  const [hasError, setHasError] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const isMatch = await unlock(passphrase);
    setHasError(!isMatch);
    if (isMatch) setPassphrase('');
  };

  if (isUnlocked) return <>{children}</>;

  return (
    <div className="relative overflow-hidden rounded-3xl">
      <LockedPlaceholder />
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 flex items-center justify-center bg-bg/30 p-4 backdrop-blur-sm"
        >
          <motion.form
            onSubmit={handleSubmit}
            animate={hasError ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}
            transition={{ duration: 0.4 }}
            className="glass w-full max-w-xs rounded-3xl p-5 text-center ring-1 ring-border/50"
          >
            <Lock className="mx-auto h-7 w-7 text-accent" />
            <p className="mt-2 text-sm font-medium">{i18n.t('news.aiAnalysisLocked')}</p>
            <p className="mb-3 text-xs text-muted">{i18n.t('news.enterPasswordUnlock')}</p>
            <input
              type="password"
              autoComplete="off"
              className="input text-center"
              placeholder={i18n.t('news.password')}
              value={passphrase}
              onChange={(e) => {
                setPassphrase(e.target.value);
                setHasError(false);
              }}
            />
            {hasError && <p className="mt-2 text-xs text-loss">{i18n.t('news.wrongPassword')}</p>}
            <button className="btn-primary mt-3 w-full" disabled={!passphrase}>{i18n.t('news.unlock')}</button>
          </motion.form>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

import { useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAiUnlock } from '../hooks/aiUnlock';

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

  return (
    <div className="relative">
      <div className={isUnlocked ? '' : 'pointer-events-none select-none blur-md'} aria-hidden={!isUnlocked}>
        {isUnlocked ? children : <div className="min-h-56 rounded-3xl bg-surface/80" />}
      </div>
      <AnimatePresence>
        {!isUnlocked && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="absolute inset-0 flex items-center justify-center rounded-3xl bg-bg/40 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleSubmit}
              animate={hasError ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}
              transition={{ duration: 0.4 }}
              className="glass w-full max-w-xs rounded-3xl p-5 text-center ring-1 ring-white/[0.06]"
            >
              <p className="text-2xl">🔒</p>
              <p className="mt-1 text-sm font-medium">Mục AI đang khoá</p>
              <p className="mb-3 text-xs text-muted">Nhập mật khẩu để mở</p>
              <input
                type="password"
                autoComplete="off"
                className="input text-center"
                placeholder="Mật khẩu"
                value={passphrase}
                onChange={(e) => {
                  setPassphrase(e.target.value);
                  setHasError(false);
                }}
              />
              {hasError && <p className="mt-2 text-xs text-loss">Sai mật khẩu</p>}
              <button className="btn-primary mt-3 w-full" disabled={!passphrase}>Mở khoá</button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { KeyRound, LockOpen } from 'lucide-react';
import { i18n } from '../../../i18n';

interface FullPassFormProps {
  hasFullPass: boolean;
  onRedeem: (code: string) => boolean;
  onRevoke: () => void;
}

export function FullPassForm({ hasFullPass, onRedeem, onRevoke }: FullPassFormProps) {
  const [code, setCode] = useState('');
  const [hasError, setHasError] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const isAccepted = onRedeem(code);
    setHasError(!isAccepted);
    if (isAccepted) setCode('');
  };

  if (hasFullPass) {
    return (
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 rounded-xl bg-profit/10 px-4 py-3 text-sm text-profit ring-1 ring-profit/25">
        <LockOpen className="h-4 w-4" />
        <span>{i18n.t('guide.fullPassActive')}</span>
        <button type="button" onClick={onRevoke} className="text-xs text-muted underline hover:text-text">
          {i18n.t('guide.fullPassRevoke')}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-8 max-w-sm">
      <label htmlFor="course-full-pass" className="mb-1.5 flex items-center justify-center gap-1.5 text-xs font-medium text-muted">
        <KeyRound className="h-3.5 w-3.5" />
        {i18n.t('guide.fullPassTitle')}
      </label>
      <div className="flex gap-2">
        <input
          id="course-full-pass"
          type="password"
          autoComplete="off"
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            setHasError(false);
          }}
          placeholder={i18n.t('guide.fullPassPlaceholder')}
          className="min-w-0 flex-1 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <button type="submit" disabled={!code.trim()} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent disabled:opacity-50">
          {i18n.t('guide.fullPassSubmit')}
        </button>
      </div>
      {hasError && <p className="mt-1.5 text-center text-xs text-loss">{i18n.t('guide.fullPassInvalid')}</p>}
    </form>
  );
}

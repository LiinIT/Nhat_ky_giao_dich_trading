import { Search, X } from 'lucide-react';
import { i18n } from '../../../i18n';

interface CourseSearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

export function CourseSearchBox({ value, onChange, placeholder }: CourseSearchBoxProps) {
  return (
    <label className="relative block w-full sm:max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="input pl-9 pr-8" />
      {value && (
        <button type="button" onClick={() => onChange('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-text" aria-label={i18n.t('guide.clearSearch')}>
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </label>
  );
}

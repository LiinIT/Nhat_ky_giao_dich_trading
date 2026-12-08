import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { Quote, RefreshCw } from 'lucide-react';
import { DISCIPLINE_QUOTES } from '../../../constants/disciplineQuotes';
import { log } from '../../../lib/logger';
import { randomIndex } from '../../../utils/randomPick';

export function DisciplineQuoteCard() {
  const { t, i18n } = useTranslation();
  const [index, setIndex] = useState(() => randomIndex(DISCIPLINE_QUOTES.length));
  const quote = DISCIPLINE_QUOTES[index];
  const text = i18n.language === 'en' ? quote.en : quote.vi;

  const showAnother = () => {
    const next = randomIndex(DISCIPLINE_QUOTES.length, index);
    log.d(`[DisciplineQuoteCard] next quote index=${next}`);
    setIndex(next);
  };

  return (
    <section className="mb-4 flex items-start gap-3 rounded-3xl bg-accent/10 p-4 ring-1 ring-accent/20 sm:p-5">
      <Quote className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
      <div className="min-w-0 flex-1">
        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="text-sm font-medium italic leading-relaxed sm:text-[15px]"
          >
            {text}
          </motion.p>
        </AnimatePresence>
        <p className="mt-1.5 text-xs text-muted">{t('overview.quoteSource')}</p>
      </div>
      <button
        type="button"
        onClick={showAnother}
        className="shrink-0 rounded-full p-1.5 text-muted transition-colors hover:bg-accent/15 hover:text-accent"
        title={t('overview.quoteNext')}
        aria-label={t('overview.quoteNext')}
      >
        <RefreshCw className="h-4 w-4" />
      </button>
    </section>
  );
}

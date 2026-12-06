import { GitCompareArrows } from 'lucide-react';
import { COMBOS } from '../../../constants/course';
import { COMBO_DISTINCTIONS } from '../../../constants/course/comboDistinctions';
import { log } from '../../../lib/logger';
import { comboAnchorId } from '../../../utils/courseAnchors';
import { i18n } from '../../../i18n';

export function ComboDistinctions({ comboId }: { comboId: string }) {
  const distinctions = COMBO_DISTINCTIONS[comboId] ?? [];
  if (distinctions.length === 0) return null;

  const scrollToCombo = (targetId: string) => {
    log.d(`[ComboDistinctions] jump from=${comboId} to=${targetId}`);
    document.getElementById(comboAnchorId(targetId))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="mt-4 rounded-2xl bg-tertiary/10 p-3 ring-1 ring-tertiary/25">
      <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-tertiary">
        <GitCompareArrows className="h-3.5 w-3.5" /> {i18n.t('guide.howDiffersFromSimilar')}
      </h4>
      <ul className="space-y-2 text-sm leading-relaxed">
        {distinctions.map((item) => (
          <li key={item.comboId}>
            <button type="button" onClick={() => scrollToCombo(item.comboId)} className="font-semibold text-tertiary underline-offset-2 hover:underline">
              vs {COMBOS.find((combo) => combo.id === item.comboId)?.name ?? item.comboId}
            </button>
            <span className="text-text/90">: {item.difference}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

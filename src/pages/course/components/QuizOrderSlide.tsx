import { i18n } from '../../../i18n';

interface QuizOrderSlideProps {
  prompt: string;
  pieces: string[];
  bankOrder: number[];
  picked: number[];
  isChecked: boolean;
  onPick: (pieceIndex: number) => void;
  onUnpick: (position: number) => void;
}

const CHIP = 'rounded-lg px-2.5 py-1.5 text-sm ring-1 transition-colors disabled:cursor-default';

export function QuizOrderSlide({ prompt, pieces, bankOrder, picked, isChecked, onPick, onUnpick }: QuizOrderSlideProps) {
  return (
    <div>
      <p className="mb-3 text-sm font-medium leading-relaxed">{prompt}</p>
      <div className="flex min-h-[3.25rem] flex-wrap content-start gap-1.5 rounded-xl border border-dashed border-border/70 p-2">
        {picked.length === 0 && <span className="self-center px-1 text-xs text-muted">{i18n.t('guide.quizTapToBuild')}</span>}
        {picked.map((pieceIndex, position) => (
          <button
            key={`${pieceIndex}-${position}`}
            type="button"
            disabled={isChecked}
            onClick={() => onUnpick(position)}
            className={`${CHIP} bg-accent/15 ring-accent/40 hover:bg-accent/25`}
          >
            {pieces[pieceIndex]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {bankOrder.map((pieceIndex) => {
          const isUsed = picked.includes(pieceIndex);
          return (
            <button
              key={pieceIndex}
              type="button"
              disabled={isChecked || isUsed}
              onClick={() => onPick(pieceIndex)}
              className={`${CHIP} ${isUsed ? 'bg-surface-3/40 text-transparent ring-border/30' : 'bg-surface-2/60 ring-border/50 hover:ring-accent/50'}`}
            >
              {pieces[pieceIndex]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

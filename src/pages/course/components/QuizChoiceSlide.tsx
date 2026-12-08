import type { Diagram } from '../../../types/course';
import { CandleDiagram } from './CandleDiagram';

interface QuizChoiceSlideProps {
  questionId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  diagram?: Diagram;
  selectedIndex: number | null;
  isChecked: boolean;
  onSelect: (index: number) => void;
}

function optionTone(index: number, correctIndex: number, selectedIndex: number | null, isChecked: boolean): string {
  if (isChecked && index === correctIndex) return 'bg-profit/10 ring-profit/50';
  if (isChecked && index === selectedIndex) return 'bg-loss/10 ring-loss/50';
  if (index === selectedIndex) return 'bg-accent/15 ring-accent/50';
  return 'bg-surface-2/60 ring-border/50 hover:bg-surface-2';
}

export function QuizChoiceSlide({ questionId, prompt, options, correctIndex, diagram, selectedIndex, isChecked, onSelect }: QuizChoiceSlideProps) {
  return (
    <div>
      {diagram && (
        <div className="mb-3">
          <CandleDiagram diagram={diagram} />
        </div>
      )}
      <p className="mb-3 text-sm font-medium leading-relaxed">{prompt}</p>
      <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
        {options.map((option, index) => (
          <label
            key={option}
            className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm ring-1 transition-colors has-[:disabled]:cursor-default ${optionTone(index, correctIndex, selectedIndex, isChecked)}`}
          >
            <input
              type="radio"
              name={questionId}
              checked={selectedIndex === index}
              disabled={isChecked}
              onChange={() => onSelect(index)}
              className="h-4 w-4 shrink-0 accent-[var(--color-accent)]"
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

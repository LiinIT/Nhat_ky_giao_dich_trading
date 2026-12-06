interface ChipMultiSelectProps {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
}

export function ChipMultiSelect({ options, value, onChange }: ChipMultiSelectProps) {
  const allOptions = [...new Set([...options, ...value])];

  const toggle = (option: string) => {
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {allOptions.map((option) => {
        const isSelected = value.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => toggle(option)}
            className={`rounded-full border px-3 py-1 text-xs transition ${
              isSelected ? 'border-accent bg-accent/15 text-accent' : 'border-border text-muted hover:text-text'
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

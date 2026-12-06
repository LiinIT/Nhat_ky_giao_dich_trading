import { forwardRef, type SelectHTMLAttributes } from 'react';

interface OptionSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: string[];
  placeholder?: string;
}

export const OptionSelect = forwardRef<HTMLSelectElement, OptionSelectProps>(
  ({ options, placeholder = '— Chọn —', ...props }, ref) => (
    <select ref={ref} className="input" {...props}>
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  ),
);

OptionSelect.displayName = 'OptionSelect';

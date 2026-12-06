import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Combobox, type ComboOption } from './Combobox';

interface ControlledComboboxProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  id?: string;
  options: (string | ComboOption)[];
  placeholder?: string;
  allowCreate?: boolean;
  allowClear?: boolean;
  onCreate?: (value: string) => void;
  transform?: (value: string) => string;
  rules?: { required?: string; validate?: (value: string) => true | string };
}

export function ControlledCombobox<T extends FieldValues>({ control, name, rules, ...comboProps }: ControlledComboboxProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      rules={{
        required: rules?.required,
        validate: rules?.validate ? (value: unknown) => rules.validate?.(String(value ?? '')) ?? true : undefined,
      }}
      render={({ field }) => <Combobox value={field.value ?? ''} onChange={field.onChange} {...comboProps} />}
    />
  );
}

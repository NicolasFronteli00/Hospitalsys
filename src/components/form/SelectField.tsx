import type { SelectHTMLAttributes } from 'react';
import { cx } from '@/utils/classNames';
import './form.css';

export type SelectOption = string | { value: string; label: string };

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value' | 'id'> {
  id: string;
  label?: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  narrow?: boolean;
}

export function SelectField({ id, label, value, options, onChange, narrow, ...rest }: SelectFieldProps) {
  return (
    <div className={cx('field', narrow && 'field--narrow')}>
      {label && <label className="field__label" htmlFor={id}>{label}</label>}
      <select id={id} className="field__select" value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
        {options.map((opt) => {
          const { value: v, label: l } = typeof opt === 'string' ? { value: opt, label: opt } : opt;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
    </div>
  );
}

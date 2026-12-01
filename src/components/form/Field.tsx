import type { InputHTMLAttributes } from 'react';
import './form.css';

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'id'> {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function Field({ id, label, value, onChange, ...rest }: FieldProps) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      <input id={id} className="field__input" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </div>
  );
}

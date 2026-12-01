import type { ButtonHTMLAttributes } from 'react';
import { cx } from '@/utils/classNames';
import './OptionButton.css';

interface OptionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export function OptionButton({ selected, className, ...rest }: OptionButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cx('option-button', selected && 'option-button--selected', className)}
      {...rest}
    />
  );
}

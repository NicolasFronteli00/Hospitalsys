import type { ButtonHTMLAttributes } from 'react';
import { cx } from '@/utils/classNames';
import './Button.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'danger';
  small?: boolean;
  block?: boolean;
}

export function Button({ variant = 'default', small, block, className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('button', variant !== 'default' && `button--${variant}`, small && 'button--small', block && 'button--block', className)}
      {...rest}
    />
  );
}

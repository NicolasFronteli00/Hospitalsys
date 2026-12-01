import type { HTMLAttributes } from 'react';
import { cx } from '@/utils/classNames';
import './Card.css';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'narrow' | 'medium' | 'wide';
  plain?: boolean;
}

export function Card({ size, plain, className, ...rest }: CardProps) {
  return <div className={cx('card', size && `card--${size}`, plain && 'card--plain', className)} {...rest} />;
}

export function CardGrid(props: HTMLAttributes<HTMLDivElement>) {
  return <div className="card-grid" {...props} />;
}

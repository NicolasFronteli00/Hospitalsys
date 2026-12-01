import type { ReactNode } from 'react';
import { cx } from '@/utils/classNames';
import './Message.css';

export function Message({ tone = 'note', children }: { tone?: 'error' | 'note'; children: ReactNode }) {
  return (
    <p className={cx('message', `message--${tone}`)} role={tone === 'error' ? 'alert' : undefined}>
      {children}
    </p>
  );
}

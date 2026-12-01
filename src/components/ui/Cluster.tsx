import type { HTMLAttributes } from 'react';
import { cx } from '@/utils/classNames';
import './Cluster.css';

interface ClusterProps extends HTMLAttributes<HTMLDivElement> {
  between?: boolean;
  /** margem superior */
  spaced?: boolean;
  /** margem inferior */
  separated?: boolean;
}

export function Cluster({ between, spaced, separated, className, ...rest }: ClusterProps) {
  return (
    <div
      className={cx('cluster', between && 'cluster--between', spaced && 'cluster--spaced', separated && 'cluster--separated', className)}
      {...rest}
    />
  );
}

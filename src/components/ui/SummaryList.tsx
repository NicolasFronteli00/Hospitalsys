import type { ReactNode } from 'react';
import './SummaryList.css';

export function SummaryList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="summary-list">
      {items.map(([term, value]) => (
        <div key={term} className="summary-list__row">
          <dt className="summary-list__term">{term}</dt>
          <dd className="summary-list__value">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

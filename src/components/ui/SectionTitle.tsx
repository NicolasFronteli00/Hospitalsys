import type { ReactNode } from 'react';
import './SectionTitle.css';

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="section-title">{children}</h3>;
}

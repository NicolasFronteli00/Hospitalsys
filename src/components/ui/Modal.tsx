import type { ReactNode } from 'react';
import './Modal.css';

export function Modal({ children }: { children: ReactNode }) {
  return (
    <div className="modal">
      <div className="modal__dialog" role="dialog" aria-modal="true">{children}</div>
    </div>
  );
}

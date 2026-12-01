import type { ReactNode } from 'react';
import './AuthLayout.css';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <section className="auth__brand">
        <div className="auth__logo">＋ Hospital HealthTech</div>
        <h2 className="auth__headline">Agendamentos sem fila e sem papel.</h2>
        <p className="auth__tagline">Entre para marcar, acompanhar e reagendar consultas.</p>
      </section>
      <div className="auth__form">{children}</div>
    </div>
  );
}

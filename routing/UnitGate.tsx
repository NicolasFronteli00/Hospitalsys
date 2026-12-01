import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { HOME_PATH } from '@/constants/routing';
import { useApp } from '@/context/useApp';

/** O médico não escolhe unidade (ela vem da escala dele): vai direto ao painel. */
export function UnitGate({ children }: { children: ReactNode }) {
  const { role } = useApp();
  if (role === 'doctor') return <Navigate to={HOME_PATH.doctor} replace />;
  return <>{children}</>;
}

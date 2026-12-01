import { Navigate, Outlet } from 'react-router-dom';
import { HOME_PATH, ROUTES } from '@/constants/routing';
import { useApp } from '@/context/useApp';
import type { Role } from '@/types';
import { BootScreen } from './BootScreen';

/**
 * Rota que exige login e, se `roles` for informado, um desses perfis.
 * Sem login volta ao início; perfil errado vai para o painel do próprio perfil.
 */
export function RequireAuth({ roles }: { roles?: readonly Role[] }) {
  const { me, role, booting } = useApp();
  if (booting) return <BootScreen />;
  if (!me || !role) return <Navigate to={ROUTES.access} replace />;
  if (roles && !roles.includes(role)) return <Navigate to={HOME_PATH[role]} replace />;
  return <Outlet />;
}

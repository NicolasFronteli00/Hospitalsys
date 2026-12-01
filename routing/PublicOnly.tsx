import { useRef } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { HOME_PATH, ROUTES } from '@/constants/routing';
import { useApp } from '@/context/useApp';
import { BootScreen } from './BootScreen';

/**
 * Telas de acesso (início, login, cadastro). Quem JÁ estava logado ao abrir uma delas vai para o painel.
 * Quem entra por elas (faz login nelas) não é redirecionado aqui: o login decide para onde ir.
 */
export function PublicOnly() {
  const { me, booting } = useApp();
  const loggedInAtEntry = useRef<boolean | null>(null);
  if (!booting && loggedInAtEntry.current === null) loggedInAtEntry.current = me !== null;

  if (booting) return <BootScreen />;
  if (loggedInAtEntry.current && me && HOME_PATH[me.role] !== ROUTES.access) {
    return <Navigate to={HOME_PATH[me.role]} replace />;
  }
  return <Outlet />;
}

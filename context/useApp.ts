import { useContext } from 'react';
import { AppContext, type AppContextValue } from './AppContext';

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp deve ser usado dentro de <AppProvider>.');
  return context;
}

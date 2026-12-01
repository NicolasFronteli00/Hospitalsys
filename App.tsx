import { ScrollToTop } from '@/components/routing/ScrollToTop';
import { Toast } from '@/components/ui/Toast';
import { useApp } from '@/context/useApp';
import { AppRoutes } from '@/routes';

export function App() {
  const { toastMessage } = useApp();
  return (
    <>
      <ScrollToTop />
      <AppRoutes />
      <Toast message={toastMessage} />
    </>
  );
}

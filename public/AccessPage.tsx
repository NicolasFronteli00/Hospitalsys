import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { useApp } from '@/context/useApp';

export function AccessPage() {
  const { go } = useApp();
  return (
    <AuthLayout>
      <Card plain>
        <PageHeader title="HOSPITAL HEALTHTECH" subtitle="Portal de Gestão Unificado" />
        <p>Selecione o modo de acesso para continuar:</p>
        <Button variant="primary" block onClick={() => go('login')}>Entrar na minha conta (Login)</Button>
        <Button block onClick={() => go('register')}>Registrar nova conta</Button>
      </Card>
    </AuthLayout>
  );
}

import { useState } from 'react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Field } from '@/components/form/Field';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { useApp } from '@/context/useApp';

export function ForgotPasswordPage() {
  const { go } = useApp();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <AuthLayout>
      <Card plain>
        {sent ? (
          <>
            <PageHeader title="Link enviado" subtitle="Verifique seu e-mail e siga as instruções para redefinir a senha." />
            <Button variant="primary" block onClick={() => go('login')}>Voltar ao login</Button>
          </>
        ) : (
          <>
            <PageHeader title="Recuperar senha" />
            <Field id="forgot-email" label="E-mail cadastrado" type="email" value={email} onChange={setEmail} />
            <Button variant="primary" block onClick={() => setSent(true)}>Enviar link</Button>
            <Button block onClick={() => go('login')}>Voltar ao login</Button>
          </>
        )}
      </Card>
    </AuthLayout>
  );
}

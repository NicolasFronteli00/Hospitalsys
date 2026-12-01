import { useState, type FormEvent } from 'react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Field } from '@/components/form/Field';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LinkButton } from '@/components/ui/LinkButton';
import { Message } from '@/components/ui/Message';
import { PageHeader } from '@/components/ui/PageHeader';
import { useApp } from '@/context/useApp';

export function LoginPage() {
  const { login, go } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    const failure = await login(identifier, password);
    setError(failure?.message ?? '');
    setSubmitting(false);
  };

  return (
    <AuthLayout>
      <Card plain>
        <form onSubmit={handleSubmit} noValidate>
          <PageHeader title="Autenticação de credenciais" />
          <Field id="login-user" label="E-mail, CPF ou Cartão do SUS" value={identifier} onChange={setIdentifier} autoComplete="username" />
          <Field id="login-password" label="Senha de acesso" type="password" value={password} onChange={setPassword} autoComplete="current-password" />
          {error && <Message tone="error">{error}</Message>}
          <Button type="submit" variant="primary" block disabled={submitting}>{submitting ? 'Entrando…' : 'Autenticar e entrar'}</Button>
          <Button block onClick={() => go('access')}>Voltar ao início</Button>
        </form>
        <Message><LinkButton onClick={() => go('forgotPassword')}>Esqueci minha senha</LinkButton></Message>
      </Card>
    </AuthLayout>
  );
}

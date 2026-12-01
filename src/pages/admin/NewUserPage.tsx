import { useState } from 'react';
import { Field } from '@/components/form/Field';
import { SelectField } from '@/components/form/SelectField';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { Message } from '@/components/ui/Message';
import { PageHeader } from '@/components/ui/PageHeader';
import { UNITS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';
import type { StaffUserInput } from '@/types';

const PROFILES: StaffUserInput['profile'][] = ['Recepção', 'Administrador'];

export function NewUserPage() {
  const { createStaffUser, unitIndex, go } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profile, setProfile] = useState<StaffUserInput['profile']>('Recepção');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  return (
    <>
      <PageHeader title="Novo usuário" subtitle={`O usuário será vinculado à Unidade ${UNITS[unitIndex]}. Para médicos, use “Registrar médico”.`} />
      <Card size="narrow">
        <Field id="user-name" label="Nome completo" value={name} onChange={setName} />
        <Field id="user-email" label="E-mail de login" type="email" value={email} onChange={setEmail} />
        <SelectField id="user-profile" label="Perfil" value={profile} options={PROFILES} onChange={(v) => setProfile(v as StaffUserInput['profile'])} />
        <Field id="user-password" label="Senha provisória (mínimo 6 caracteres)" type="password" value={password} onChange={setPassword} autoComplete="new-password" />
        {error && <Message tone="error">{error}</Message>}
        <Cluster spaced>
          <Button onClick={() => go('users')}>Cancelar</Button>
          <Button variant="primary" onClick={async () => setError((await createStaffUser({ name, email, profile, password }))?.message ?? '')}>Criar usuário</Button>
        </Cluster>
      </Card>
    </>
  );
}

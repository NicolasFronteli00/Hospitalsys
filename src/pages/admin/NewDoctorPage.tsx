import { useState } from 'react';
import { CheckboxField } from '@/components/form/CheckboxField';
import { Field } from '@/components/form/Field';
import { SelectField } from '@/components/form/SelectField';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { Message } from '@/components/ui/Message';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { PageHeader } from '@/components/ui/PageHeader';
import { ACCEPTED_INSURERS, SPECIALTIES, UNITS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';
import type { DoctorInput } from '@/types';

const INITIAL: DoctorInput = {
  name: '', crm: '', specialty: SPECIALTIES[0], email: '', password: '',
  unitIndex: 0, acceptedInsurers: [...ACCEPTED_INSURERS],
};

export function NewDoctorPage() {
  const { createDoctor, unitIndex, go } = useApp();
  const [form, setForm] = useState<DoctorInput>(INITIAL);
  const [error, setError] = useState('');
  const patch = (changes: Partial<DoctorInput>) => setForm((f) => ({ ...f, ...changes }));
  const toggleInsurer = (insurer: string, checked: boolean) =>
    patch({ acceptedInsurers: checked ? [...form.acceptedInsurers, insurer] : form.acceptedInsurers.filter((i) => i !== insurer) });

  return (
    <>
      <PageHeader title="Registrar médico" subtitle={`O médico será vinculado à Unidade ${UNITS[unitIndex]} e define a própria escala ao entrar.`} />
      <Card size="wide">
        <Field id="doc-name" label="Nome completo" value={form.name} onChange={(name) => patch({ name })} />
        <Field id="doc-crm" label="CRM (ex.: 12345-SP)" value={form.crm} onChange={(crm) => patch({ crm })} />
        <SelectField id="doc-specialty" label="Especialidade" value={form.specialty} options={SPECIALTIES} onChange={(specialty) => patch({ specialty })} />
        <Field id="doc-email" label="E-mail de login" type="email" value={form.email} onChange={(email) => patch({ email })} />
        <Field id="doc-password" label="Senha provisória (mínimo 6 caracteres)" type="password" value={form.password} onChange={(password) => patch({ password })} autoComplete="new-password" />
        <SectionTitle>Convênios aceitos</SectionTitle>
        <Cluster>
          {ACCEPTED_INSURERS.map((insurer) => (
            <CheckboxField key={insurer} label={insurer} checked={form.acceptedInsurers.includes(insurer)} onChange={(checked) => toggleInsurer(insurer, checked)} />
          ))}
        </Cluster>
        {error && <Message tone="error">{error}</Message>}
        <Cluster spaced>
          <Button onClick={() => go('clinicalStaff')}>Cancelar</Button>
          <Button variant="primary" onClick={async () => setError((await createDoctor(form))?.message ?? '')}>Salvar médico</Button>
        </Cluster>
      </Card>
    </>
  );
}

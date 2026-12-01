import { useState } from 'react';
import { Field } from '@/components/form/Field';
import { SelectField } from '@/components/form/SelectField';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { Message } from '@/components/ui/Message';
import { PageHeader } from '@/components/ui/PageHeader';
import { INSURERS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';
import { sanitize } from '@/utils/format';

export function NewInsurancePage() {
  const { addInsurance, go } = useApp();
  const [operator, setOperator] = useState<string>(INSURERS[0]);
  const [plan, setPlan] = useState('');
  const [card, setCard] = useState('');
  const [expiry, setExpiry] = useState('');
  const [beneficiary, setBeneficiary] = useState('Titular');
  const [holder, setHolder] = useState('');
  const [error, setError] = useState('');

  const save = async () => {
    const failure = await addInsurance({ operator, plan: sanitize(plan), cardNumber: card });
    setError(failure?.message ?? '');
  };

  return (
    <>
      <PageHeader title="Adicionar convênio" subtitle="Cadastre a carteirinha para usar nos agendamentos." />
      <Card size="medium">
        <SelectField id="ins-operator" label="Operadora" value={operator} options={INSURERS} onChange={setOperator} />
        <Field id="ins-plan" label="Plano" placeholder="Ex.: Plano Premium" value={plan} onChange={setPlan} />
        <Field id="ins-card" label="Número da carteirinha" value={card} onChange={setCard} inputMode="numeric" />
        {error && <Message tone="error">{error}</Message>}
        <Field id="ins-expiry" label="Validade" type="month" value={expiry} onChange={setExpiry} />
        <SelectField id="ins-beneficiary" label="Beneficiário" value={beneficiary} options={['Titular', 'Dependente']} onChange={setBeneficiary} />
        <Field id="ins-holder" label="Nome do titular (se dependente)" value={holder} onChange={setHolder} />
        <Cluster spaced>
          <Button onClick={() => go('account')}>Cancelar</Button>
          <Button variant="primary" onClick={save}>Salvar convênio</Button>
        </Cluster>
      </Card>
    </>
  );
}

import { useState } from 'react';
import { Field } from '@/components/form/Field';
import { SelectField } from '@/components/form/SelectField';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { PageHeader } from '@/components/ui/PageHeader';
import { useApp } from '@/context/useApp';

export function ScheduleWaitlistPage() {
  const { selectedDoctor, userName, joinWaitlist, go } = useApp();
  const [name, setName] = useState(userName);
  const [channel, setChannel] = useState('WhatsApp');
  const [contact, setContact] = useState('');

  return (
    <>
      <PageHeader
        title="Lista de espera"
        subtitle={`${selectedDoctor?.name} (${selectedDoctor?.specialty}) não tem vaga hoje. Avisaremos quando abrir um horário.`}
      />
      <Card size="narrow">
        <Field id="wait-name" label="Nome do paciente" value={name} onChange={setName} />
        <SelectField id="wait-channel" label="Avisar por" value={channel} options={['WhatsApp', 'E-mail']} onChange={setChannel} />
        <Field id="wait-contact" label="Contato" value={contact} onChange={setContact} />
        <Cluster spaced>
          <Button onClick={() => go('scheduleSpecialty')}>Voltar</Button>
          <Button variant="primary" onClick={joinWaitlist}>Entrar na lista</Button>
        </Cluster>
      </Card>
    </>
  );
}

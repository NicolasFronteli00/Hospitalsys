import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import { Message } from '@/components/ui/Message';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { SelectField } from '@/components/form/SelectField';
import { useApp } from '@/context/useApp';

const REASONS = ['Imprevisto pessoal', 'Vou remarcar', 'Outro'];

export function CancelAppointmentModal() {
  const { cancelingAppointment, getDoctor, confirmCancel, dismissCancel } = useApp();
  const [reason, setReason] = useState(REASONS[0]);
  if (!cancelingAppointment) return null;

  return (
    <Modal>
      <PageHeader
        title="Cancelar consulta"
        subtitle={`${getDoctor(cancelingAppointment.doctorId)?.name ?? 'Médico'} • ${cancelingAppointment.date} às ${cancelingAppointment.time}`}
      />
      <SelectField id="cancel-reason" label="Motivo" value={reason} options={REASONS} onChange={setReason} />
      <Message>Cancelamentos com menos de 24 horas podem gerar cobrança, conforme a política da unidade.</Message>
      <Cluster spaced>
        <Button variant="danger" onClick={confirmCancel}>Cancelar consulta</Button>
        <Button onClick={dismissCancel}>Manter</Button>
      </Cluster>
    </Modal>
  );
}

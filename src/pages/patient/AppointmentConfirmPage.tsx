import { Navigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routing';
import { StatusBadge } from '@/features/appointments/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { Message } from '@/components/ui/Message';
import { PageHeader } from '@/components/ui/PageHeader';
import { SummaryList } from '@/components/ui/SummaryList';
import { UNITS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';
import { addMinutes } from '@/utils/slots';

export function AppointmentConfirmPage() {
  const { selectedAppointment: a, getDoctor, unitIndex, confirmPresence, startReschedule, requestCancel, go } = useApp();
  const doctor = a ? getDoctor(a.doctorId) : undefined;
  if (!a || !doctor) return <Navigate to={ROUTES.myAppointments} replace />;
  const upcoming = a.status === 'Próximos';

  return (
    <>
      <PageHeader title="Confirmar consulta" subtitle="Confirme sua presença para garantir a vaga." />
      <Card size="medium">
        <SummaryList
          items={[
            ['Paciente', a.patient],
            ['Médico', `${doctor.name} (${doctor.specialty})`],
            ['Data / hora', `${a.date}, das ${a.time} às ${addMinutes(a.time, a.durationMinutes)}`],
            ['Unidade', `Unidade ${UNITS[unitIndex]}`],
            ['Situação', <StatusBadge key="status" appointment={a} />],
          ]}
        />
        <Message>Chegue 15 minutos antes e leve documento com foto. Se não puder comparecer, reagende ou cancele com antecedência.</Message>
        {a.confirmed && upcoming && <Message>Presença já confirmada.</Message>}
      </Card>
      <Cluster spaced>
        <Button onClick={() => go('myAppointments')}>Voltar</Button>
        {upcoming && <Button onClick={() => startReschedule(a.id)}>Reagendar</Button>}
        {upcoming && <Button variant="danger" onClick={() => requestCancel(a.id)}>Cancelar</Button>}
        <Button variant="primary" disabled={!upcoming || a.confirmed} onClick={confirmPresence}>Confirmar presença</Button>
      </Cluster>
    </>
  );
}

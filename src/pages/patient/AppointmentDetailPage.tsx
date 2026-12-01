import { Navigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routing';
import { StatusBadge } from '@/features/appointments/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Card, CardGrid } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { Message } from '@/components/ui/Message';
import { PageHeader } from '@/components/ui/PageHeader';
import { SummaryList } from '@/components/ui/SummaryList';
import { UNITS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';
import { addMinutes } from '@/utils/slots';

export function AppointmentDetailPage() {
  const { selectedAppointment: a, getDoctor, unitIndex, openAppointment, startReschedule, requestCancel, go } = useApp();
  const doctor = a ? getDoctor(a.doctorId) : undefined;
  if (!a || !doctor) return <Navigate to={ROUTES.myAppointments} replace />;
  const upcoming = a.status === 'Próximos';

  return (
    <>
      <PageHeader title="Detalhes da consulta" subtitle={<StatusBadge appointment={a} />} />
      <CardGrid>
        <Card>
          <b>Dados</b>
          <SummaryList
            items={[
              ['Paciente', a.patient], ['Médico', doctor.name], ['CRM', doctor.crm], ['Especialidade', doctor.specialty],
              ['Unidade', UNITS[unitIndex]], ['Data', a.date], ['Horário', `${a.time} às ${addMinutes(a.time, a.durationMinutes)}`],
            ]}
          />
        </Card>
        <Card>
          <b>Orientações</b>
          <Message>Chegue 15 minutos antes, leve documento com foto e a carteirinha do convênio, se tiver. Traga exames anteriores.</Message>
        </Card>
      </CardGrid>
      <Cluster spaced>
        <Button onClick={() => go('myAppointments')}>Voltar</Button>
        {upcoming && !a.confirmed && <Button variant="primary" onClick={() => openAppointment(a.id, 'appointmentConfirm')}>Confirmar consulta</Button>}
        {upcoming && <Button onClick={() => startReschedule(a.id)}>Reagendar</Button>}
        {upcoming && <Button variant="danger" onClick={() => requestCancel(a.id)}>Cancelar</Button>}
      </Cluster>
    </>
  );
}

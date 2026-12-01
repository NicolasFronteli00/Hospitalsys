import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routing';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { PageHeader } from '@/components/ui/PageHeader';
import { useApp } from '@/context/useApp';

export function ScheduleDonePage() {
  const { selectedAppointment: appointment, getDoctor, openAppointment, go, clearBookingChoices } = useApp();

  // Já na tela nova: o próximo agendamento começa sem dia/horário, mas com o mesmo médico.
  useEffect(() => {
    clearBookingChoices();
  }, []);

  if (!appointment) return <Navigate to={ROUTES.scheduleSpecialty} replace />;

  return (
    <Card size="narrow">
      <PageHeader
        title="Consulta agendada"
        subtitle={
          <>
            Protocolo <b>{appointment.protocol}</b>
            <br />
            {getDoctor(appointment.doctorId)?.name} • {appointment.date} às {appointment.time}
          </>
        }
      />
      <Cluster>
        <Button onClick={() => window.print()}>Baixar comprovante</Button>
        <Button variant="primary" onClick={() => openAppointment(appointment.id, 'appointmentConfirm')}>Confirmar consulta</Button>
        <Button onClick={() => go('myAppointments')}>Meus agendamentos</Button>
      </Cluster>
    </Card>
  );
}

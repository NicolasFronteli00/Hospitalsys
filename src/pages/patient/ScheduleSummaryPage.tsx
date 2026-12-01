import { Navigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routing';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { PageHeader } from '@/components/ui/PageHeader';
import { SummaryList } from '@/components/ui/SummaryList';
import { UNITS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';
import { formatDate } from '@/utils/format';
import { addMinutes } from '@/utils/slots';

export function ScheduleSummaryPage() {
  const { selectedDoctor, booking, userName, unitIndex, confirmBooking, go } = useApp();
  if (!selectedDoctor || booking.day === null || !booking.time) return <Navigate to={ROUTES.scheduleSpecialty} replace />;
  const rescheduling = booking.rescheduleId !== null;

  return (
    <>
      <PageHeader title={rescheduling ? 'Confirmar reagendamento' : 'Resumo final do agendamento'} />
      <Card size="medium">
        <SummaryList
          items={[
            ['Paciente', userName],
            ['Médico', `${selectedDoctor.name} (${selectedDoctor.specialty})`],
            ['Data / hora', `${formatDate(new Date(booking.day))}, das ${booking.time} às ${addMinutes(booking.time, selectedDoctor.slotMinutes)}`],
            ['Unidade', UNITS[unitIndex]],
          ]}
        />
      </Card>
      <Cluster spaced>
        <Button onClick={() => go('scheduleCalendar')}>Voltar</Button>
        <Button variant="primary" onClick={confirmBooking}>
          {rescheduling ? 'Confirmar reagendamento' : 'Confirmar e concluir agendamento'}
        </Button>
      </Cluster>
    </>
  );
}

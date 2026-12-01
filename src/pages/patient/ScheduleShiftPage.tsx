import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import { OptionButton } from '@/components/ui/OptionButton';
import { PageHeader } from '@/components/ui/PageHeader';
import { SHIFTS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';

export function ScheduleShiftPage() {
  const { selectedDoctor, booking, bookingShift, selectShift, go } = useApp();
  const shifts = SHIFTS.map((shift, index) => ({ shift, index })).filter(({ index }) => selectedDoctor?.shifts.includes(index) ?? true);

  return (
    <>
      <PageHeader title="Passo 2 de 3: selecione o turno pretendido" subtitle={`${selectedDoctor?.name} (${selectedDoctor?.specialty})`} />
      {shifts.map(({ shift, index }) => (
        <OptionButton key={shift.label} selected={index === bookingShift} onClick={() => selectShift(index)}>
          <span>{shift.label} — consultas de {selectedDoctor?.slotMinutes ?? 30} min</span>
        </OptionButton>
      ))}
      <Cluster spaced>
        <Button onClick={() => go(booking.rescheduleId ? 'myAppointments' : 'scheduleSpecialty')}>Voltar</Button>
        <Button variant="primary" onClick={() => go('scheduleCalendar')}>Avançar para calendário</Button>
      </Cluster>
    </>
  );
}

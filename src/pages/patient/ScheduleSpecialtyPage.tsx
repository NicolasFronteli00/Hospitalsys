import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import { EmptyState } from '@/components/ui/EmptyState';
import { OptionButton } from '@/components/ui/OptionButton';
import { PageHeader } from '@/components/ui/PageHeader';
import { UNITS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';

export function ScheduleSpecialtyPage() {
  const { bookableDoctors, unitIndex, selectedDoctor, selectDoctor, go } = useApp();
  return (
    <>
      <PageHeader title="Passo 1 de 3: selecione a especialidade médica" subtitle={`Médicos que atendem na Unidade ${UNITS[unitIndex]}.`} />
      {bookableDoctors.length === 0 && <EmptyState>Nenhum médico disponível nesta unidade no momento.</EmptyState>}
      {bookableDoctors.map((doctor) => (
        <OptionButton key={doctor.id} selected={doctor.id === selectedDoctor?.id} onClick={() => selectDoctor(doctor.id)}>
          <span>{doctor.specialty} — {doctor.name}</span>
          {doctor.availableToday ? <Badge tone="success">Disponível hoje</Badge> : <Badge tone="warning">Próxima vaga: amanhã</Badge>}
        </OptionButton>
      ))}
      <Cluster spaced>
        <Button variant="primary" disabled={!selectedDoctor} onClick={() => go('scheduleShift')}>Avançar para turno</Button>
        {selectedDoctor && !selectedDoctor.availableToday && <Button onClick={() => go('scheduleWaitlist')}>Entrar na lista de espera</Button>}
      </Cluster>
    </>
  );
}

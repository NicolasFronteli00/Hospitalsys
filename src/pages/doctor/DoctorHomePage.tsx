import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import { PageHeader } from '@/components/ui/PageHeader';
import { Stats } from '@/components/ui/Stats';
import { useApp } from '@/context/useApp';

export function DoctorHomePage() {
  const { currentDoctor, appointments, go } = useApp();
  const mine = appointments.filter((a) => a.doctorId === currentDoctor?.id && a.status === 'Próximos');
  return (
    <>
      <PageHeader title={`Olá, ${currentDoctor?.name ?? ''}`} subtitle={currentDoctor?.specialty} />
      <Stats items={[{ value: mine.length, label: 'Consultas agendadas' }, { value: mine.filter((a) => a.confirmed).length, label: 'Confirmadas' }]} />
      <Cluster>
        <Button variant="primary" onClick={() => go('doctorAgenda')}>Ver minha agenda</Button>
        <Button onClick={() => go('doctorSchedule')}>Definir escala</Button>
      </Cluster>
    </>
  );
}

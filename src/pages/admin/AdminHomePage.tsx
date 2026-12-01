import { PageHeader } from '@/components/ui/PageHeader';
import { Stats } from '@/components/ui/Stats';
import { UNITS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';

export function AdminHomePage() {
  const { unitDoctors, unitAppointments, unitStaff, unitIndex } = useApp();
  return (
    <>
      <PageHeader title="Visão geral da gestão" subtitle={`Indicadores da Unidade ${UNITS[unitIndex]}. Troque a unidade ativa no topo da página.`} />
      <Stats
        items={[
          { value: unitDoctors.length, label: 'Médicos na unidade' },
          { value: unitAppointments.filter((a) => a.status === 'Próximos').length, label: 'Consultas agendadas' },
          { value: unitStaff.filter((u) => u.active).length, label: 'Equipe ativa' },
          { value: UNITS.length, label: 'Unidades da rede' },
        ]}
      />
      <p>Use o menu para registrar médicos, acompanhar consultas e gerenciar a equipe desta unidade.</p>
    </>
  );
}

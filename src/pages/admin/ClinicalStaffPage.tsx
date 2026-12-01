import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import { DataTable } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { UNITS, formatShifts } from '@/constants/hospital';
import { useApp } from '@/context/useApp';
import { formatWeekdays } from '@/utils/format';

export function ClinicalStaffPage() {
  const { unitDoctors, unitIndex, viewDoctorAppointments, deleteDoctor, go } = useApp();
  return (
    <>
      <Cluster between>
        <PageHeader title="Corpo clínico" subtitle={`Médicos ativos na Unidade ${UNITS[unitIndex]}.`} />
        <Button variant="primary" onClick={() => go('newDoctor')}>Registrar médico</Button>
      </Cluster>
      {unitDoctors.length ? (
        <DataTable
          headers={['Médico', 'CRM', 'Especialidade', 'Atendimento', 'Hoje', 'Ação']}
          rows={unitDoctors.map((d) => ({
            key: d.id,
            cells: [
              d.name, d.crm, d.specialty, d.weekdays.length ? `${formatWeekdays(d.weekdays)} (${formatShifts(d.shifts)}, ${d.slotMinutes} min)` : 'Escala não definida',
              <Badge key="today" tone={d.availableToday ? 'success' : 'warning'}>{d.availableToday ? 'Disponível' : 'Sem vaga'}</Badge>,
              <Cluster key="actions">
                <Button small onClick={() => viewDoctorAppointments(d.id)}>Ver consultas</Button>
                <Button small variant="danger" onClick={() => deleteDoctor(d.id)}>Excluir</Button>
              </Cluster>,
            ],
          }))}
        />
      ) : (
        <EmptyState>Nenhum médico atua nesta unidade ainda.</EmptyState>
      )}
    </>
  );
}

import { StatusBadge } from '@/features/appointments/StatusBadge';
import { DataTable } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { useApp } from '@/context/useApp';
import { formatDocument } from '@/utils/format';

export function DoctorAgendaPage() {
  const { currentDoctor, appointments } = useApp();
  const list = appointments
    .filter((a) => a.doctorId === currentDoctor?.id && a.status === 'Próximos')
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      <PageHeader title={`Agenda de atendimentos (${currentDoctor?.name} — ${currentDoctor?.specialty})`} />
      {list.length ? (
        <DataTable
          headers={['Horário', 'Data', 'Paciente', 'CPF / SUS', 'Situação']}
          rows={list.map((a) => ({
            key: a.id,
            cells: [a.time, a.date.slice(0, 5), a.patient, formatDocument(a.patientDocument), <StatusBadge key="s" appointment={a} />],
          }))}
        />
      ) : (
        <EmptyState>Nenhuma consulta agendada.</EmptyState>
      )}
    </>
  );
}

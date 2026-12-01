import { StatusBadge } from '@/features/appointments/StatusBadge';
import { SelectField } from '@/components/form/SelectField';
import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import { DataTable } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { useApp } from '@/context/useApp';

export function AllAppointmentsPage() {
  const { unitAppointments, unitDoctors, getDoctor, doctorFilter, setDoctorFilter, deleteAppointment } = useApp();
  // um filtro guardado de médico de outra unidade não vale na unidade ativa
  const activeFilter = unitDoctors.some((d) => d.id === doctorFilter) ? doctorFilter : '';
  const list = unitAppointments.filter((a) => !activeFilter || a.doctorId === activeFilter);
  const options = [{ value: '', label: 'Todos os médicos' }, ...unitDoctors.map((d) => ({ value: d.id, label: d.name }))];

  return (
    <>
      <PageHeader title="Consultas agendadas" subtitle="Agendamentos dos médicos da unidade ativa." />
      <Cluster separated>
        <SelectField id="filter-doctor" aria-label="Filtrar por médico" narrow value={activeFilter} options={options} onChange={setDoctorFilter} />
      </Cluster>
      {list.length ? (
        <DataTable
          headers={['Paciente', 'Médico', 'Data e hora', 'Situação', 'Ação']}
          rows={list.map((a) => ({
            key: a.id,
            cells: [
              a.patient, getDoctor(a.doctorId)?.name, `${a.date.slice(0, 5)} (${a.time})`,
              a.status === 'Próximos' ? <StatusBadge key="s" appointment={a} /> : a.status,
              <Button key="d" small variant="danger" onClick={() => deleteAppointment(a.id)}>Excluir</Button>,
            ],
          }))}
        />
      ) : (
        <EmptyState>Nenhuma consulta encontrada.</EmptyState>
      )}
    </>
  );
}

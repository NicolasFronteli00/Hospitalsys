import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import { DataTable } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { LinkButton } from '@/components/ui/LinkButton';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { UNITS } from '@/constants/hospital';
import { APPOINTMENT_TAB_SLUGS, ROUTES, slugToTab } from '@/constants/routing';
import { useApp } from '@/context/useApp';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { AppointmentStatus } from '@/types';

const TABS: readonly AppointmentStatus[] = ['Próximos', 'Realizados', 'Cancelados'];

export function MyAppointmentsPage() {
  const { appointments, userName, unitIndex, getDoctor, openAppointment, startReschedule, requestCancel, go } = useApp();
  const { tab: slug } = useParams();
  const navigate = useNavigate();
  const activeTab = slugToTab(APPOINTMENT_TAB_SLUGS, slug);
  useDocumentTitle(`Meus agendamentos — ${activeTab ?? ''}`);
  if (!activeTab) return <Navigate to={`${ROUTES.myAppointments}/${APPOINTMENT_TAB_SLUGS.Próximos}`} replace />;

  const list = appointments.filter((a) => a.patient === userName && a.status === activeTab);

  return (
    <>
      <PageHeader title={`Minhas consultas ativas na Unidade ${UNITS[unitIndex]}`} />
      <Tabs tabs={TABS} active={activeTab} onChange={(tab) => navigate(`${ROUTES.myAppointments}/${APPOINTMENT_TAB_SLUGS[tab]}`)} />
      {list.length ? (
        <DataTable
          headers={['Paciente', 'Especialidade', 'Médico', 'Data e hora', 'Ação']}
          rows={list.map((a) => {
            const doctor = getDoctor(a.doctorId);
            const upcoming = a.status === 'Próximos';
            return {
              key: a.id,
              cells: [
                a.patient, doctor?.specialty, doctor?.name, `${a.date.slice(0, 5)} (${a.time})`,
                <Cluster key="actions">
                  <Button small onClick={() => openAppointment(a.id, 'appointmentDetail')}>Detalhes</Button>
                  {upcoming && !a.confirmed && <Button small variant="primary" onClick={() => openAppointment(a.id, 'appointmentConfirm')}>Confirmar</Button>}
                  {upcoming && <Button small onClick={() => startReschedule(a.id)}>Reagendar</Button>}
                  {upcoming && <Button small variant="danger" onClick={() => requestCancel(a.id)}>Cancelar</Button>}
                </Cluster>,
              ],
            };
          })}
        />
      ) : (
        <EmptyState>
          Nenhuma consulta em "{activeTab}".<br />
          <LinkButton onClick={() => go('scheduleSpecialty')}>Agendar uma consulta</LinkButton>
        </EmptyState>
      )}
    </>
  );
}

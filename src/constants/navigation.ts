import type { Role } from '@/types';
import { BOOKING_BASE, ROUTES } from './routing';

export interface NavItem {
  label: string;
  /** endereço da seção; o item fica ativo em qualquer tela abaixo dele */
  to: string;
}

export const NAV_ITEMS: Record<Role, NavItem[]> = {
  patient: [
    { label: 'Painel principal', to: ROUTES.patientHome },
    { label: 'Agendar consulta', to: BOOKING_BASE },
    { label: 'Meus agendamentos', to: ROUTES.myAppointments },
    { label: 'Minha conta', to: ROUTES.account },
  ],
  admin: [
    { label: 'Início ADM', to: ROUTES.adminHome },
    { label: 'Registrar médico', to: ROUTES.newDoctor },
    { label: 'Corpo clínico', to: ROUTES.clinicalStaff },
    { label: 'Consultas agendadas', to: ROUTES.allAppointments },
    { label: 'Usuários', to: ROUTES.users },
    { label: 'Unidades', to: ROUTES.units },
  ],
  doctor: [
    { label: 'Painel doutor', to: ROUTES.doctorHome },
    { label: 'Definir escala', to: ROUTES.doctorSchedule },
    { label: 'Meus agendamentos', to: ROUTES.doctorAgenda },
  ],
  reception: [],
};

export const ROLE_LABELS: Record<Role, string> = {
  patient: 'Paciente',
  doctor: 'Médico',
  admin: 'Administração (Gestão)',
  reception: 'Recepção',
};

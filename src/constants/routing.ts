import type { AccountTab, AppointmentStatus, Role, View } from '@/types';

/**
 * Endereço de cada tela, no formato /perfil/seção-do-menu/função (aparece ao lado do localhost).
 * As rotas são montadas com o React Router em src/routes.tsx.
 */
export const ROUTES: Record<View, string> = {
  access: '/',
  login: '/login',
  register: '/cadastro',
  forgotPassword: '/recuperar-senha',
  unitSelect: '/selecionar-unidade',

  patientHome: '/paciente/painel-principal',
  scheduleSpecialty: '/paciente/agendar-consulta/escolher-medico',
  scheduleShift: '/paciente/agendar-consulta/escolher-turno',
  scheduleCalendar: '/paciente/agendar-consulta/calendario-e-horarios',
  scheduleSummary: '/paciente/agendar-consulta/resumo',
  scheduleDone: '/paciente/agendar-consulta/consulta-agendada',
  scheduleWaitlist: '/paciente/agendar-consulta/lista-de-espera',
  myAppointments: '/paciente/meus-agendamentos',
  appointmentDetail: '/paciente/meus-agendamentos/detalhes',
  appointmentConfirm: '/paciente/meus-agendamentos/confirmar-consulta',
  account: '/paciente/minha-conta',
  newInsurance: '/paciente/minha-conta/convenios/adicionar',

  adminHome: '/admin/inicio',
  newDoctor: '/admin/registrar-medico',
  clinicalStaff: '/admin/corpo-clinico',
  allAppointments: '/admin/consultas-agendadas',
  users: '/admin/usuarios',
  newUser: '/admin/usuarios/novo-usuario',
  units: '/admin/unidades',

  doctorHome: '/medico/painel',
  doctorSchedule: '/medico/definir-escala',
  doctorAgenda: '/medico/meus-agendamentos',
};

/** Todas as telas do agendamento ficam sob este endereço. */
export const BOOKING_BASE = '/paciente/agendar-consulta';

export const HOME_PATH: Record<Role, string> = {
  patient: ROUTES.patientHome,
  admin: ROUTES.adminHome,
  doctor: ROUTES.doctorHome,
  reception: ROUTES.access,
};

/** Abas aparecem no final do endereço (ex.: /paciente/minha-conta/notificacoes). */
export const ACCOUNT_TAB_SLUGS: Record<AccountTab, string> = { Perfil: 'perfil', Convênios: 'convenios', Notificações: 'notificacoes' };
export const APPOINTMENT_TAB_SLUGS: Record<AppointmentStatus, string> = { Próximos: 'proximas', Realizados: 'realizadas', Cancelados: 'canceladas' };

/** Aba correspondente ao trecho do endereço (ou null quando o trecho não existe). */
export function slugToTab<T extends string>(slugs: Record<T, string>, slug: string | undefined): T | null {
  return (Object.keys(slugs) as T[]).find((tab) => slugs[tab] === slug) ?? null;
}

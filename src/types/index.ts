export type Role = 'patient' | 'doctor' | 'admin' | 'reception';
export type AccountType = 'patient' | 'admin';
export type StaffProfile = 'Médico' | 'Recepção' | 'Administrador';
export type AppointmentStatus = 'Próximos' | 'Realizados' | 'Cancelados';
export type AccountTab = 'Perfil' | 'Convênios' | 'Notificações';
export type Coverage = 'Particular' | 'Convênio';

export type View =
  | 'access' | 'login' | 'register' | 'forgotPassword' | 'unitSelect'
  | 'patientHome' | 'scheduleSpecialty' | 'scheduleShift' | 'scheduleCalendar'
  | 'scheduleSummary' | 'scheduleDone' | 'scheduleWaitlist' | 'myAppointments'
  | 'appointmentDetail' | 'appointmentConfirm' | 'account' | 'newInsurance'
  | 'adminHome' | 'newDoctor' | 'clinicalStaff' | 'allAppointments' | 'users' | 'newUser' | 'units'
  | 'doctorHome' | 'doctorSchedule' | 'doctorAgenda';

export interface Insurance {
  id: string;
  operator: string;
  plan: string;
  cardLast4: string;
}

export interface Account {
  id: string;
  role: Role;
  name: string;
  email: string;
  cpf: string;
  birthDate: string;
  phone: string;
  address: string;
  insurances: Insurance[];
}

export interface Doctor {
  id: string;
  /** id do usuário (login) deste médico */
  userId: string;
  name: string;
  specialty: string;
  crm: string;
  availableToday: boolean;
  /** 0 = domingo … 6 = sábado */
  weekdays: number[];
  /** turnos de atendimento: 0 = manhã, 1 = tarde */
  shifts: number[];
  /** intervalo entre consultas, em minutos (15, 30 ou 60) */
  slotMinutes: number;
  unitIndex: number;
  acceptedInsurers: string[];
}

export interface StaffUser {
  id: string;
  name: string;
  profile: StaffProfile;
  active: boolean;
  email: string;
  /** unidade onde atua; null = todas as unidades */
  unitIndex: number | null;
}

export interface Appointment {
  id: string;
  patient: string;
  /** CPF/SUS do paciente (somente dígitos) */
  patientDocument: string;
  doctorId: string;
  /** dd/mm/aaaa */
  date: string;
  time: string;
  durationMinutes: number;
  status: AppointmentStatus;
  confirmed: boolean;
  protocol?: string;
}

export interface BookingState {
  doctorId: string | null;
  shift: number;
  monthOffset: number;
  /** timestamp do dia escolhido */
  day: number | null;
  time: string | null;
  rescheduleId: string | null;
}

/** Valores do assistente público de cadastro (todos os perfis em um único objeto). */
export interface RegisterFormValues {
  accountType: AccountType | null;
  name: string;
  email: string;
  password: string;
  passwordConfirm: string;
  authCode: string;
  document: string;
  birthDate: string;
  phone: string;
  coverage: Coverage;
  insurer: string;
  cardNumber: string;
}

export interface DoctorInput {
  name: string;
  crm: string;
  specialty: string;
  email: string;
  password: string;
  unitIndex: number;
  acceptedInsurers: string[];
}

export interface StaffUserInput {
  name: string;
  email: string;
  password: string;
  profile: Exclude<StaffProfile, 'Médico'>;
  /** preenchido pelo sistema com a unidade ativa de quem cria */
  unitIndex?: number | null;
}

export interface ProfileInput {
  name: string;
  phone: string;
  email: string;
  address: string;
}

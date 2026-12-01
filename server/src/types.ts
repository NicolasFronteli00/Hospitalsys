import type { Row } from './db/pool';

export type Role = 'patient' | 'doctor' | 'admin' | 'reception';
export type StaffProfile = 'Médico' | 'Recepção' | 'Administrador';

export interface AuthUser {
  id: string;
  role: Role;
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

export interface UserRow extends Row {
  id: string;
  role: Role;
  name: string;
  email: string;
  cpf: string | null;
  birth_date: string | null;
  phone: string;
  address: string;
  password_hash: string;
  active: number;
  unit_index: number | null;
}

export interface InsuranceRow extends Row {
  id: string;
  operator_name: string;
  plan: string;
  card_last4: string;
}

export interface DoctorRow extends Row {
  id: string;
  user_id: string;
  name: string;
  specialty: string;
  crm: string;
  available_today: number;
  unit_index: number;
  shift_mask: number;
  slot_minutes: number;
  weekdays: unknown;
  accepted_insurers: unknown;
}

export interface AppointmentRow extends Row {
  id: string;
  status: 'Próximos' | 'Realizados' | 'Cancelados';
  confirmed: number;
  protocol: string | null;
  duration_minutes: number;
  appt_date: string;
  appt_time: string;
  doctor_id: string;
  patient_name: string;
  patient_cpf: string | null;
}

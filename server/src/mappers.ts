import { fromShiftMask } from './shifts';
import type { AppointmentRow, DoctorRow, InsuranceRow, StaffProfile, UserRow } from './types';

export const asArray = <T>(value: unknown): T[] => {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
};

const toBrDate = (iso: string): string => iso.split('-').reverse().join('/');

const PROFILE_BY_ROLE: Record<string, StaffProfile> = {
  doctor: 'Médico',
  admin: 'Administrador',
  reception: 'Recepção',
};

export const toUserDto = (user: UserRow, insurances: InsuranceRow[]) => ({
  id: user.id,
  role: user.role,
  name: user.name,
  email: user.email,
  cpf: user.cpf ?? '',
  birthDate: user.birth_date ?? '',
  phone: user.phone,
  address: user.address,
  insurances: insurances.map((i) => ({ id: i.id, operator: i.operator_name, plan: i.plan, cardLast4: i.card_last4 })),
});

export const toStaffDto = (user: Pick<UserRow, 'id' | 'name' | 'email' | 'role' | 'active' | 'unit_index'>) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  profile: PROFILE_BY_ROLE[user.role],
  active: Boolean(user.active),
  /** unidade onde atua; null = todas */
  unitIndex: user.unit_index ?? null,
});

export const toDoctorDto = (row: DoctorRow) => ({
  id: row.id,
  userId: row.user_id,
  name: row.name,
  specialty: row.specialty,
  crm: row.crm,
  availableToday: Boolean(row.available_today),
  weekdays: asArray<number>(row.weekdays),
  shifts: fromShiftMask(row.shift_mask ?? 3),
  slotMinutes: row.slot_minutes ?? 30,
  unitIndex: row.unit_index,
  acceptedInsurers: asArray<string>(row.accepted_insurers),
});

export const toAppointmentDto = (row: AppointmentRow) => ({
  id: row.id,
  patient: row.patient_name,
  patientDocument: row.patient_cpf ?? '',
  doctorId: row.doctor_id,
  date: toBrDate(String(row.appt_date).slice(0, 10)),
  time: row.appt_time,
  durationMinutes: row.duration_minutes ?? 30,
  status: row.status,
  confirmed: Boolean(row.confirmed),
  protocol: row.protocol ?? undefined,
});

import type {
  Account, Appointment, Doctor, DoctorInput, ProfileInput, RegisterFormValues, StaffUser, StaffUserInput,
} from '@/types';
import { api } from './client';

export interface AuthResponse {
  token: string;
  user: Account;
}

export interface SlotInput {
  doctorId: string;
  /** aaaa-mm-dd */
  date: string;
  time: string;
}

export interface TakenSlot {
  /** aaaa-mm-dd */
  date: string;
  time: string;
  durationMinutes: number;
}

export const authApi = {
  login: (identifier: string, password: string) => api.post<AuthResponse>('/auth/login', { identifier, password }),
  registerPatient: (v: RegisterFormValues) =>
    api.post<AuthResponse>('/auth/register/patient', {
      name: v.name, document: v.document, birthDate: v.birthDate, email: v.email, phone: v.phone,
      password: v.password, coverage: v.coverage, insurer: v.insurer, cardNumber: v.cardNumber,
    }),
  registerAdmin: (v: RegisterFormValues) =>
    api.post<AuthResponse>('/auth/register/admin', {
      name: v.name, email: v.email, password: v.password, authCode: v.authCode,
    }),
};

export const meApi = {
  get: () => api.get<Account>('/me'),
  update: (input: ProfileInput) => api.put<Account>('/me', input),
  addInsurance: (input: { operator: string; plan: string; cardNumber: string }) =>
    api.post<Account>('/me/insurances', input),
  removeInsurance: (id: string) => api.delete<Account>(`/me/insurances/${id}`),
};

export const doctorsApi = {
  list: () => api.get<Doctor[]>('/doctors'),
  create: (input: DoctorInput) => api.post<Doctor>('/doctors', input),
  remove: (id: string) => api.delete<null>(`/doctors/${id}`),
  saveSchedule: (weekdays: number[], unitIndex: number, shifts: number[], slotMinutes: number) =>
    api.put<null>('/doctors/me/schedule', { weekdays, unitIndex, shifts, slotMinutes }),
};

export const appointmentsApi = {
  list: () => api.get<Appointment[]>('/appointments'),
  /** horários já ocupados de um médico no mês (aaaa-mm) */
  taken: (doctorId: string, month: string) =>
    api.get<TakenSlot[]>(`/appointments/taken?doctorId=${encodeURIComponent(doctorId)}&month=${month}`),
  create: (input: SlotInput) => api.post<Appointment>('/appointments', input),
  reschedule: (id: string, input: SlotInput) => api.patch<Appointment>(`/appointments/${id}/reschedule`, input),
  confirm: (id: string) => api.patch<Appointment>(`/appointments/${id}/confirm`),
  cancel: (id: string) => api.patch<Appointment>(`/appointments/${id}/cancel`),
  remove: (id: string) => api.delete<null>(`/appointments/${id}`),
};

export const usersApi = {
  list: () => api.get<StaffUser[]>('/users'),
  create: (input: StaffUserInput) => api.post<StaffUser>('/users', input),
  toggle: (id: string) => api.patch<StaffUser>(`/users/${id}/toggle`),
};

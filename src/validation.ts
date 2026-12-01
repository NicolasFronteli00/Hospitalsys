import { config, MIN_PASSWORD, SLOT_MINUTES_OPTIONS, UNIT_COUNT } from './config';
import { HttpError } from './errors';
import type { DoctorInput } from './types';

const EMAIL_REGEX = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const text = (value: unknown): string => (typeof value === 'string' ? value.replace(/[<>"]/g, '').trim() : '');
export const normalizeEmail = (value: unknown): string => (typeof value === 'string' ? value.trim().toLowerCase() : '');
export const onlyDigits = (value: unknown): string => (typeof value === 'string' ? value.replace(/\D/g, '') : '');

export function requireName(value: unknown, message = 'Informe o nome completo.'): string {
  const name = text(value);
  if (!name) throw new HttpError(400, message, 'name');
  if (name.length > 120) throw new HttpError(400, 'O nome pode ter no máximo 120 caracteres.', 'name');
  return name;
}

export function requireEmail(value: unknown): string {
  const email = normalizeEmail(value);
  if (!EMAIL_REGEX.test(email) || email.length > 160) throw new HttpError(400, 'Informe um e-mail válido.', 'email');
  return email;
}

export function requirePassword(value: unknown): string {
  const password = typeof value === 'string' ? value : '';
  if (password.length < MIN_PASSWORD) {
    throw new HttpError(400, `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`, 'password');
  }
  if (password.length > 72) throw new HttpError(400, 'A senha pode ter no máximo 72 caracteres.', 'password');
  return password;
}

export function requireDocument(value: unknown): string {
  const digits = onlyDigits(value);
  if (digits.length !== 11 && digits.length !== 15) {
    throw new HttpError(400, 'Informe um CPF (11 dígitos) ou cartão do SUS (15 dígitos).', 'document');
  }
  return digits;
}

export function requireAuthCode(value: unknown): void {
  if (typeof value !== 'string' || value.trim() !== config.staffAuthCode) {
    throw new HttpError(403, 'Código de autorização inválido. Solicite-o à administração do hospital.', 'authCode');
  }
}

export function requireWeekdays(value: unknown): number[] {
  const days = Array.isArray(value) ? value : [];
  const valid = [...new Set(days.filter((d): d is number => Number.isInteger(d) && d >= 1 && d <= 5))].sort();
  if (!valid.length) throw new HttpError(400, 'Selecione ao menos um dia de atendimento.', 'weekdays');
  return valid;
}

export function requireUnitIndex(value: unknown): number {
  if (!Number.isInteger(value) || (value as number) < 0 || (value as number) >= UNIT_COUNT) {
    throw new HttpError(400, 'Unidade inválida.', 'unitIndex');
  }
  return value as number;
}

export function requireDate(value: unknown): string {
  if (typeof value !== 'string' || !DATE_REGEX.test(value) || Number.isNaN(Date.parse(value))) {
    throw new HttpError(400, 'Data inválida.', 'date');
  }
  return value;
}

export function optionalDate(value: unknown): string | null {
  return typeof value === 'string' && DATE_REGEX.test(value) && !Number.isNaN(Date.parse(value)) ? value : null;
}

/** Confere só o formato (hh:mm); se o horário existe na agenda do médico é conferido ao agendar. */
export function requireSlot(value: unknown): string {
  if (typeof value !== 'string' || !TIME_REGEX.test(value)) {
    throw new HttpError(400, 'Horário inválido.', 'time');
  }
  return value;
}

export function requireSlotMinutes(value: unknown): number {
  if (!(SLOT_MINUTES_OPTIONS as readonly unknown[]).includes(value)) {
    throw new HttpError(400, 'Escolha um intervalo de 15, 30 ou 60 minutos.', 'slotMinutes');
  }
  return value as number;
}

export function requireShifts(value: unknown): number[] {
  const list = Array.isArray(value) ? value : [];
  const valid = [...new Set(list.filter((s): s is number => s === 0 || s === 1))].sort();
  if (!valid.length) throw new HttpError(400, 'Selecione o turno de atendimento.', 'shifts');
  return valid;
}

/** Cadastro de médico feito pelo administrador. Dias, turno e intervalo o próprio médico define depois, na escala. */
export function parseDoctorInput(body: Record<string, unknown>): DoctorInput {
  const crm = text(body.crm);
  if (!text(body.name) || !crm) throw new HttpError(400, 'Informe nome e CRM.', 'crm');
  if (crm.length > 20) throw new HttpError(400, 'CRM muito longo.', 'crm');
  const specialty = text(body.specialty);
  if (!specialty || specialty.length > 60) throw new HttpError(400, 'Informe a especialidade.', 'specialty');
  const insurers = Array.isArray(body.acceptedInsurers) ? body.acceptedInsurers.map(text).filter(Boolean) : [];

  return {
    name: requireName(body.name),
    crm,
    specialty,
    email: requireEmail(body.email),
    password: requirePassword(body.password),
    unitIndex: requireUnitIndex(body.unitIndex),
    acceptedInsurers: insurers,
  };
}

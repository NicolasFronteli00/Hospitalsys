import { REGISTER_FLOWS } from '@/constants/registration';
import { EMAIL_REGEX, MIN_PASSWORD } from '@/constants/rules';
import type { DoctorInput, ProfileInput, RegisterFormValues, StaffUserInput } from '@/types';
import { normalizeEmail, onlyDigits, sanitize } from '@/utils/format';

/**
 * Validações de formato feitas no navegador para dar retorno rápido.
 * Unicidade (e-mail, CPF, CRM) e código de autorização são conferidos pelo servidor.
 * Todas retornam a mensagem de erro, ou '' quando válido.
 */
const validateEmail = (email: string): string =>
  EMAIL_REGEX.test(normalizeEmail(email)) ? '' : 'Informe um e-mail válido.';

function validatePassword(password: string, confirm: string | null): string {
  if (password.length < MIN_PASSWORD) return `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`;
  if (confirm !== null && password !== confirm) return 'As senhas não conferem.';
  return '';
}

const validateCredentials = (email: string, password: string, confirm: string | null): string =>
  validateEmail(email) || validatePassword(password, confirm);

const validateAuthCode = (code: string): string =>
  code.trim() ? '' : 'Informe o código de autorização do hospital.';

const validateDoctorIdentity = (name: string, crm: string): string =>
  sanitize(name) && sanitize(crm) ? '' : 'Informe nome e CRM.';

export const validateDoctorInput = (input: DoctorInput): string =>
  validateDoctorIdentity(input.name, input.crm) ||
  validateCredentials(input.email, input.password, null);

export const validateStaffUser = (input: StaffUserInput): string =>
  sanitize(input.name) ? validateCredentials(input.email, input.password, null) : 'Informe o nome do usuário.';

export const validateProfile = (input: ProfileInput): string =>
  sanitize(input.name) ? validateEmail(input.email) : 'Informe o nome completo.';

export const validateInsuranceCard = (cardNumber: string): string =>
  onlyDigits(cardNumber).length >= 4 ? '' : 'Informe o número da carteirinha (pelo menos 4 dígitos).';

function validatePatientStep(step: number, v: RegisterFormValues): string {
  if (step === 0) {
    const digits = onlyDigits(v.document);
    if (!sanitize(v.name)) return 'Informe o nome completo.';
    if (digits.length !== 11 && digits.length !== 15) return 'Informe um CPF (11 dígitos) ou cartão do SUS (15 dígitos).';
  }
  if (step === 1) return validateCredentials(v.email, v.password, v.passwordConfirm);
  if (step === 2 && v.coverage === 'Convênio') {
    return sanitize(v.insurer) ? validateInsuranceCard(v.cardNumber) : 'Informe a operadora do convênio.';
  }
  return '';
}

function validateAdminStep(step: number, v: RegisterFormValues): string {
  if (step === 0) return sanitize(v.name) ? validateEmail(v.email) : 'Informe o nome completo.';
  if (step === 1) return validatePassword(v.password, v.passwordConfirm) || validateAuthCode(v.authCode);
  return '';
}

export function validateRegisterStep(v: RegisterFormValues, step: number): string {
  switch (v.accountType) {
    case 'patient': return validatePatientStep(step, v);
    case 'admin': return validateAdminStep(step, v);
    default: return '';
  }
}

/** Valida todas as etapas; devolve a primeira com problema. */
export function validateRegistration(v: RegisterFormValues): { step: number; error: string } | null {
  if (!v.accountType) return null;
  for (let step = 0; step < REGISTER_FLOWS[v.accountType].steps.length; step += 1) {
    const error = validateRegisterStep(v, step);
    if (error) return { step, error };
  }
  return null;
}

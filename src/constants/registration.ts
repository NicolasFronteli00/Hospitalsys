import type { AccountType, RegisterFormValues } from '@/types';

export const REGISTER_FLOWS: Record<AccountType, { title: string; steps: string[] }> = {
  patient: { title: 'Criar nova conta de paciente', steps: ['dados pessoais', 'contato', 'convênio'] },
  admin: { title: 'Criar nova conta de administrador', steps: ['dados pessoais', 'acesso e autorização'] },
};

export const ACCOUNT_TYPE_OPTIONS: { type: AccountType; label: string; description: string }[] = [
  { type: 'patient', label: 'Paciente', description: 'Agende e acompanhe suas consultas.' },
  { type: 'admin', label: 'Administrador', description: 'Gerencie corpo clínico, usuários e consultas.' },
];

export const INITIAL_REGISTER_VALUES: RegisterFormValues = {
  accountType: null,
  name: '',
  email: '',
  password: '',
  passwordConfirm: '',
  authCode: '',
  document: '',
  birthDate: '',
  phone: '',
  coverage: 'Particular',
  insurer: '',
  cardNumber: '',
};

/** Etapa do assistente onde cada campo aparece (para voltar à etapa certa quando o servidor recusa um dado). */
export const FIELD_STEPS: Record<AccountType, Record<string, number>> = {
  patient: { name: 0, document: 0, email: 1, password: 1, insurer: 2, cardNumber: 2 },
  admin: { name: 0, email: 0, password: 1, authCode: 1 },
};

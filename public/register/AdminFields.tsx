import { Field } from '@/components/form/Field';
import type { RegisterFieldsProps } from './types';

export function AdminFields({ step, values, onChange }: RegisterFieldsProps) {
  if (step === 0) {
    return (
      <>
        <Field id="reg-name" label="Nome completo" value={values.name} onChange={(name) => onChange({ name })} autoComplete="name" />
        <Field id="reg-email" label="E-mail de login" type="email" value={values.email} onChange={(email) => onChange({ email })} autoComplete="email" />
      </>
    );
  }
  return (
    <>
      <Field id="reg-password" label="Senha (mínimo 6 caracteres)" type="password" value={values.password} onChange={(password) => onChange({ password })} autoComplete="new-password" />
      <Field id="reg-password2" label="Confirmar senha" type="password" value={values.passwordConfirm} onChange={(passwordConfirm) => onChange({ passwordConfirm })} autoComplete="new-password" />
      <Field id="reg-auth-code" label="Código de autorização do hospital" type="password" value={values.authCode} onChange={(authCode) => onChange({ authCode })} autoComplete="off" />
    </>
  );
}

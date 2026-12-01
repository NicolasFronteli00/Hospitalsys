import { Field } from '@/components/form/Field';
import { SelectField } from '@/components/form/SelectField';
import { COVERAGE_OPTIONS } from '@/constants/hospital';
import type { Coverage } from '@/types';
import type { RegisterFieldsProps } from './types';

export function PatientFields({ step, values, onChange }: RegisterFieldsProps) {
  if (step === 0) {
    return (
      <>
        <Field id="reg-name" label="Nome completo" value={values.name} onChange={(name) => onChange({ name })} autoComplete="name" />
        <Field id="reg-document" label="CPF / SUS" value={values.document} onChange={(document) => onChange({ document })} inputMode="numeric" />
        <Field id="reg-birth" label="Data de nascimento" type="date" value={values.birthDate} onChange={(birthDate) => onChange({ birthDate })} />
      </>
    );
  }
  if (step === 1) {
    return (
      <>
        <Field id="reg-email" label="E-mail de contato" type="email" value={values.email} onChange={(email) => onChange({ email })} autoComplete="email" />
        <Field id="reg-phone" label="Telefone" type="tel" value={values.phone} onChange={(phone) => onChange({ phone })} autoComplete="tel" />
        <Field id="reg-password" label="Senha (mínimo 6 caracteres)" type="password" value={values.password} onChange={(password) => onChange({ password })} autoComplete="new-password" />
        <Field id="reg-password2" label="Confirmar senha" type="password" value={values.passwordConfirm} onChange={(passwordConfirm) => onChange({ passwordConfirm })} autoComplete="new-password" />
      </>
    );
  }
  return (
    <>
      <SelectField id="reg-coverage" label="Atendimento" value={values.coverage} options={COVERAGE_OPTIONS} onChange={(v) => onChange({ coverage: v as Coverage })} />
      {values.coverage === 'Convênio' && (
        <>
          <Field id="reg-insurer" label="Operadora" value={values.insurer} onChange={(insurer) => onChange({ insurer })} />
          <Field id="reg-card" label="Número da carteirinha" value={values.cardNumber} onChange={(cardNumber) => onChange({ cardNumber })} inputMode="numeric" />
        </>
      )}
    </>
  );
}

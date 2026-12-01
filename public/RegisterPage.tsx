import { useState, type FormEvent } from 'react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { Message } from '@/components/ui/Message';
import { PageHeader } from '@/components/ui/PageHeader';
import { FIELD_STEPS, INITIAL_REGISTER_VALUES, REGISTER_FLOWS } from '@/constants/registration';
import { useApp } from '@/context/useApp';
import { validateRegisterStep, validateRegistration } from '@/services/validators';
import type { AccountType, RegisterFormValues } from '@/types';
import { AccountTypeChooser } from './register/AccountTypeChooser';
import { AdminFields } from './register/AdminFields';
import { PatientFields } from './register/PatientFields';

const FIELDS = { patient: PatientFields, admin: AdminFields };

export function RegisterPage() {
  const { go, registerPatient, registerAdminAccount } = useApp();
  const [values, setValues] = useState<RegisterFormValues>(INITIAL_REGISTER_VALUES);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const type = values.accountType;
  const patch = (changes: Partial<RegisterFormValues>) => setValues((current) => ({ ...current, ...changes }));

  const chooseType = (accountType: AccountType | null) => {
    patch({ accountType });
    setStep(0);
    setError('');
  };

  if (!type) {
    return (
      <AuthLayout>
        <Card plain>
          <PageHeader title="Criar nova conta" subtitle="Que tipo de conta você quer criar?" />
          <AccountTypeChooser onSelect={chooseType} />
          <Cluster spaced><Button onClick={() => go('access')}>Voltar ao início</Button></Cluster>
        </Card>
      </AuthLayout>
    );
  }

  const flow = REGISTER_FLOWS[type];
  const isLastStep = step === flow.steps.length - 1;
  const Fields = FIELDS[type];

  const goToStep = (target: number) => {
    if (target > step) {
      const message = validateRegisterStep(values, step);
      if (message) return setError(message);
    }
    setError('');
    setStep(target);
  };

  const finish = async () => {
    const problem = validateRegistration(values);
    if (problem) {
      setStep(problem.step);
      return setError(problem.error);
    }
    setSubmitting(true);
    const failure = type === 'patient' ? await registerPatient(values) : await registerAdminAccount(values);
    setSubmitting(false);
    if (failure) {
      setError(failure.message);
      // volta para a etapa do campo que o servidor recusou (e-mail repetido, código…)
      const target = failure.field ? FIELD_STEPS[type][failure.field] : undefined;
      if (target !== undefined) setStep(target);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isLastStep) void finish();
    else goToStep(step + 1);
  };

  return (
    <AuthLayout>
      <Card plain>
        <form onSubmit={handleSubmit} noValidate>
          <PageHeader title={flow.title} subtitle={`Passo ${step + 1} de ${flow.steps.length}: ${flow.steps[step]}`} />
          <Fields step={step} values={values} onChange={patch} />
          {error && <Message tone="error">{error}</Message>}
          <Cluster spaced>
            <Button onClick={() => (step === 0 ? chooseType(null) : goToStep(step - 1))}>Voltar</Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Enviando…' : isLastStep ? 'Concluir registro e entrar' : 'Avançar'}
            </Button>
          </Cluster>
        </form>
      </Card>
    </AuthLayout>
  );
}

import type { RegisterFormValues } from '@/types';

export interface RegisterFieldsProps {
  step: number;
  values: RegisterFormValues;
  onChange: (patch: Partial<RegisterFormValues>) => void;
}

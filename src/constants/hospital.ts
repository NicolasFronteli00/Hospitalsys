export const UNITS = ['Curitiba (PR)', 'Londrina (PR)', 'Maringá (PR)'] as const;
export const UNIT_OPTIONS = UNITS.map((name, index) => ({ value: String(index), label: `Unidade ${name}` }));

export interface Shift {
  label: string;
  name: string;
  start: string;
  end: string;
}

/** Turnos de atendimento. Os horários de cada turno são gerados pelo intervalo do médico (ver utils/slots.ts). */
export const SHIFTS: readonly Shift[] = [
  { label: 'Turno da manhã (08:00 às 12:00)', name: 'turno da manhã', start: '08:00', end: '12:00' },
  { label: 'Turno da tarde (13:30 às 17:30)', name: 'turno da tarde', start: '13:30', end: '17:30' },
];

export const SLOT_MINUTES_OPTIONS = [
  { value: '15', label: '15 minutos' },
  { value: '30', label: '30 minutos' },
  { value: '60', label: '60 minutos' },
];

export const WEEKDAYS_PLURAL = [
  'domingos', 'segundas-feiras', 'terças-feiras', 'quartas-feiras', 'quintas-feiras', 'sextas-feiras', 'sábados',
] as const;

export const CALENDAR_HEADERS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'] as const;

export const WORKDAYS = [
  { value: 1, label: 'Segunda-feira', short: 'Seg' },
  { value: 2, label: 'Terça-feira', short: 'Ter' },
  { value: 3, label: 'Quarta-feira', short: 'Qua' },
  { value: 4, label: 'Quinta-feira', short: 'Qui' },
  { value: 5, label: 'Sexta-feira', short: 'Sex' },
] as const;


export const SPECIALTIES = ['Cardiologia', 'Pediatria', 'Ortopedia', 'Clínico geral'] as const;
export const INSURERS = ['Unimed', 'Bradesco Saúde', 'SulAmérica', 'Amil', 'Hapvida', 'Outra'] as const;
export const ACCEPTED_INSURERS = ['Particular', 'Unimed', 'Bradesco Saúde'] as const;
export const COVERAGE_OPTIONS = ['Particular', 'Convênio'] as const;

/** Escolhas de turno ao definir a escala (índices de SHIFTS: 0 = manhã, 1 = tarde). */
export type ShiftChoiceValue = 'morning' | 'afternoon' | 'both';
const SHIFT_CHOICES: readonly { value: ShiftChoiceValue; label: string; shifts: number[] }[] = [
  { value: 'morning', label: 'Turno da manhã (08:00 às 12:00)', shifts: [0] },
  { value: 'afternoon', label: 'Turno da tarde (13:30 às 17:30)', shifts: [1] },
  { value: 'both', label: 'Manhã e tarde', shifts: [0, 1] },
];
export const SHIFT_OPTIONS = SHIFT_CHOICES.map((c) => ({ value: c.value, label: c.label }));
export const shiftsOf = (value: string): number[] => SHIFT_CHOICES.find((c) => c.value === value)?.shifts ?? [0, 1];
export const shiftChoiceOf = (shifts: number[]): ShiftChoiceValue =>
  SHIFT_CHOICES.find((c) => c.shifts.join() === [...shifts].sort().join())?.value ?? 'both';
export const formatShifts = (shifts: number[]): string =>
  shifts.length === 1 ? (shifts[0] === 0 ? 'manhã' : 'tarde') : 'manhã e tarde';

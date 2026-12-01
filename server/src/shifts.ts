import { SHIFT_RANGES } from './config';

export const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const toTime = (total: number): string =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;

/** 0 = manhã, 1 = tarde. No banco os turnos ficam em uma máscara: 1 = manhã, 2 = tarde, 3 = ambos. */
export const toShiftMask = (shifts: number[]): number => shifts.reduce((mask, shift) => mask | (1 << shift), 0);

export const fromShiftMask = (mask: number): number[] => [0, 1].filter((shift) => (mask & (1 << shift)) !== 0);

/** Horários de início de um turno, de `minutes` em `minutes`; a última consulta termina no fim do turno. */
function generateSlots(shift: number, minutes: number): string[] {
  const { start, end } = SHIFT_RANGES[shift];
  const slots: string[] = [];
  for (let t = toMinutes(start); t + minutes <= toMinutes(end); t += minutes) slots.push(toTime(t));
  return slots;
}

export const slotsForMask = (mask: number, minutes: number): string[] =>
  fromShiftMask(mask).flatMap((shift) => generateSlots(shift, minutes));

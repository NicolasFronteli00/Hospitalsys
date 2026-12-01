import { SHIFTS } from '@/constants/hospital';

const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const toTime = (total: number): string =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;

/** Horários de início de um turno, de `minutes` em `minutes`; a última consulta termina no fim do turno. */
export function generateSlots(shiftIndex: number, minutes: number): string[] {
  const { start, end } = SHIFTS[shiftIndex];
  const slots: string[] = [];
  for (let t = toMinutes(start); t + minutes <= toMinutes(end); t += minutes) slots.push(toTime(t));
  return slots;
}

export const addMinutes = (time: string, minutes: number): string => toTime(toMinutes(time) + minutes);

export interface BusySlot {
  time: string;
  durationMinutes: number;
}

/** Um horário está ocupado se a consulta dele sobrepõe qualquer consulta já marcada (mesmo de duração diferente). */
export function isSlotBusy(time: string, minutes: number, busy: readonly BusySlot[]): boolean {
  const start = toMinutes(time);
  return busy.some((b) => toMinutes(b.time) < start + minutes && start < toMinutes(b.time) + b.durationMinutes);
}

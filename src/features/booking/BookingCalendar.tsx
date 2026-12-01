import { CALENDAR_HEADERS } from '@/constants/hospital';
import { cx } from '@/utils/classNames';
import { toIsoDate } from '@/utils/format';
import type { Doctor } from '@/types';
import './BookingCalendar.css';

type DayStatus = 'available' | 'full' | 'off';

const STATUS_LABEL: Record<DayStatus, string> = {
  available: 'Vagas disponíveis',
  full: 'Lotado',
  off: 'Sem atendimento',
};

function getDayStatus(date: Date, today: Date, doctor: Doctor, isFull: boolean): DayStatus {
  const weekday = date.getDay();
  if (weekday === 0 || weekday === 6 || date <= today) return 'off';
  if (!doctor.weekdays.includes(weekday)) return 'off'; // dia em que o médico não atende
  return isFull ? 'full' : 'available'; // "Lotado" só quando todos os horários do turno estão ocupados
}

interface BookingCalendarProps {
  doctor: Doctor;
  monthOffset: number;
  selectedDay: number | null;
  /** datas (aaaa-mm-dd) sem nenhum horário livre no turno escolhido */
  fullDates: ReadonlySet<string>;
  onSelect: (timestamp: number) => void;
}

export function BookingCalendar({ doctor, monthOffset, selectedDay, fullDates, onSelect }: BookingCalendarProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const first = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();

  return (
    <div className="calendar">
      {CALENDAR_HEADERS.map((h) => <div key={h} className="calendar__weekday">{h}</div>)}
      {Array.from({ length: first.getDay() }, (_, i) => <div key={`empty-${i}`} className="calendar__cell calendar__cell--empty" />)}
      {Array.from({ length: daysInMonth }, (_, i) => {
        const date = new Date(first.getFullYear(), first.getMonth(), i + 1);
        const status = getDayStatus(date, today, doctor, fullDates.has(toIsoDate(date)));
        return (
          <button
            key={i}
            type="button"
            disabled={status !== 'available'}
            className={cx('calendar__cell', `calendar__cell--${status}`, selectedDay === +date && 'calendar__cell--selected')}
            onClick={() => onSelect(+date)}
          >
            <b>{i + 1}</b>
            <small className="calendar__label">{STATUS_LABEL[status]}</small>
          </button>
        );
      })}
    </div>
  );
}

export function CalendarLegend() {
  return (
    <div className="calendar-legend">
      <b>Legenda:</b>
      <span><i className="calendar-legend__swatch calendar-legend__swatch--available" />Verde: vaga livre</span>
      <span><i className="calendar-legend__swatch calendar-legend__swatch--full" />Vermelho: lotado (sem horários livres)</span>
      <span><i className="calendar-legend__swatch calendar-legend__swatch--off" />Cinza: sem atendimento</span>
    </div>
  );
}

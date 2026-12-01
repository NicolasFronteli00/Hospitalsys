import { Navigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routing';
import { useEffect, useMemo, useState } from 'react';
import { appointmentsApi, type TakenSlot } from '@/api/services';
import { BookingCalendar, CalendarLegend } from '@/features/booking/BookingCalendar';
import { TimeSlotPicker } from '@/features/booking/TimeSlotPicker';
import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import { PageHeader } from '@/components/ui/PageHeader';
import { Message } from '@/components/ui/Message';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { SHIFTS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';
import { generateSlots, isSlotBusy, type BusySlot } from '@/utils/slots';
import { formatDate, formatWeekdays, monthTitle, toIsoDate } from '@/utils/format';

/** aaaa-mm do mês exibido (0 = mês atual). */
const monthKey = (offset: number): string => {
  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
};

type TakenState =
  | { status: 'loading' }
  | { status: 'ready'; slots: TakenSlot[] }
  | { status: 'error'; message: string };

export function ScheduleCalendarPage() {
  const { selectedDoctor, booking, bookingShift, changeMonth, selectDay, selectTime, go } = useApp();
  const [taken, setTaken] = useState<TakenState>({ status: 'loading' });
  const [reloadKey, setReloadKey] = useState(0);
  const doctorId = selectedDoctor?.id;
  const month = monthKey(booking.monthOffset);
  const shift = SHIFTS[bookingShift];
  const minutes = selectedDoctor?.slotMinutes ?? 30;
  const slots = useMemo(() => generateSlots(bookingShift, minutes), [bookingShift, minutes]);

  // Busca no servidor os horários já ocupados do médico no mês exibido. Se falhar, avisa (não finge que está livre).
  useEffect(() => {
    if (!doctorId) {
      setTaken({ status: 'ready', slots: [] });
      return undefined;
    }
    let cancelled = false;
    setTaken({ status: 'loading' });
    appointmentsApi
      .taken(doctorId, month)
      .then((slots) => {
        if (!cancelled) setTaken({ status: 'ready', slots });
      })
      .catch((error: unknown) => {
        if (!cancelled) setTaken({ status: 'error', message: error instanceof Error ? error.message : 'Erro inesperado.' });
      });
    return () => {
      cancelled = true;
    };
  }, [doctorId, month, reloadKey]);

  const takenByDate = useMemo(() => {
    const byDate: Record<string, BusySlot[]> = {};
    if (taken.status === 'ready') {
      taken.slots.forEach((slot) => {
        (byDate[slot.date.slice(0, 10)] ??= []).push({ time: slot.time, durationMinutes: slot.durationMinutes });
      });
    }
    return byDate;
  }, [taken]);

  const fullDates = useMemo(
    () => new Set(Object.entries(takenByDate).filter(([, busy]) => slots.every((t) => isSlotBusy(t, minutes, busy))).map(([date]) => date)),
    [takenByDate, slots, minutes],
  );

  if (!selectedDoctor) return <Navigate to={ROUTES.scheduleSpecialty} replace />;
  const day = booking.day !== null ? new Date(booking.day) : null;

  return (
    <>
      <Cluster between>
        <PageHeader
          title={`Passo 3 de 3: calendário e horários — ${monthTitle(booking.monthOffset)}`}
          subtitle={`${selectedDoctor.name} (${selectedDoctor.specialty}) atende às ${formatWeekdays(selectedDoctor.weekdays)}, no ${shift.name}.`}
        />
        <Cluster>
          {booking.monthOffset > 0 && <Button small aria-label="Mês anterior" onClick={() => changeMonth(-1)}>&lt;</Button>}
          <Button small aria-label="Próximo mês" onClick={() => changeMonth(1)}>&gt;</Button>
        </Cluster>
      </Cluster>

      <BookingCalendar
        doctor={selectedDoctor}
        monthOffset={booking.monthOffset}
        selectedDay={booking.day}
        fullDates={fullDates}
        onSelect={selectDay}
      />
      <CalendarLegend />

      {taken.status === 'error' && (
        <Cluster spaced>
          <Message tone="error">Não foi possível verificar os horários ocupados. {taken.message}</Message>
          <Button small onClick={() => setReloadKey((k) => k + 1)}>Tentar de novo</Button>
        </Cluster>
      )}

      {day && taken.status === 'loading' && <Cluster spaced><Message>Carregando horários…</Message></Cluster>}

      {day && taken.status === 'ready' && (
        <>
          <SectionTitle>Horários em {formatDate(day)}</SectionTitle>
          <TimeSlotPicker
            slots={slots}
            selected={booking.time}
            isTaken={(time) => isSlotBusy(time, minutes, takenByDate[toIsoDate(day)] ?? [])}
            onSelect={selectTime}
          />
        </>
      )}

      {!day && taken.status !== 'error' && (
        <Cluster spaced><Message>Selecione um dia em verde para ver os horários.</Message></Cluster>
      )}

      <Cluster spaced>
        <Button onClick={() => go('scheduleShift')}>Voltar</Button>
        <Button variant="primary" disabled={!booking.time} onClick={() => go('scheduleSummary')}>Revisar resumo</Button>
      </Cluster>
    </>
  );
}

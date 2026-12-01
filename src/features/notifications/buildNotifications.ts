import type { BadgeTone } from '@/components/ui/Badge';
import type { Appointment, Doctor } from '@/types';

export interface AppNotification {
  id: string;
  text: string;
  badge: string;
  tone: BadgeTone;
  /** consulta a que a notificação se refere e a tela que ela abre ao ser clicada */
  appointmentId: string;
  target: 'appointmentConfirm' | 'appointmentDetail';
  hint: string;
}

const parseBrDate = (value: string): Date => {
  const [day, month, year] = value.split('/').map(Number);
  return new Date(year, month - 1, day);
};

/** Notificações calculadas a partir das consultas reais do paciente (sem nenhuma consulta, não há notificação). */
export function buildNotifications(
  appointments: Appointment[],
  getDoctor: (id: string) => Doctor | undefined,
  now: Date = new Date(),
): AppNotification[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const doctorName = (a: Appointment) => getDoctor(a.doctorId)?.name ?? 'o médico';
  const byDate = (a: Appointment, b: Appointment) => +parseBrDate(a.date) - +parseBrDate(b.date) || a.time.localeCompare(b.time);

  const upcoming = appointments.filter((a) => a.status === 'Próximos').sort(byDate);
  const finished = appointments.filter((a) => a.status !== 'Próximos').sort((a, b) => byDate(b, a));

  const items: AppNotification[] = upcoming.map((a) => {
    const when = `${a.date} às ${a.time}`;
    const days = Math.round((+parseBrDate(a.date) - +today) / 86400000);
    if (!a.confirmed) {
      return {
        id: a.id, appointmentId: a.id, target: 'appointmentConfirm', hint: 'Abrir a confirmação da consulta',
        text: `Confirme sua consulta com ${doctorName(a)} em ${when}.`, badge: 'Ação necessária', tone: 'warning',
      };
    }
    if (days <= 2) {
      return {
        id: a.id, appointmentId: a.id, target: 'appointmentDetail', hint: 'Ver detalhes da consulta',
        text: `Lembrete: consulta em breve com ${doctorName(a)} em ${when}.`, badge: 'Em breve', tone: 'warning',
      };
    }
    return {
      id: a.id, appointmentId: a.id, target: 'appointmentDetail', hint: 'Ver detalhes da consulta',
      text: `Consulta confirmada com ${doctorName(a)} em ${when}.`, badge: 'Confirmada', tone: 'success',
    };
  });

  finished.forEach((a) => {
    const done = a.status === 'Realizados';
    items.push({
      id: a.id,
      appointmentId: a.id,
      target: 'appointmentDetail',
      hint: 'Ver detalhes da consulta',
      text: `Consulta com ${doctorName(a)} em ${a.date} ${done ? 'concluída' : 'cancelada'}.`,
      badge: done ? 'Concluída' : 'Cancelada',
      tone: done ? 'neutral' : 'danger',
    });
  });
  return items;
}

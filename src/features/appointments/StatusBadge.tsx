import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { Appointment } from '@/types';

function getStatusBadge(appointment: Appointment): { label: string; tone: BadgeTone } {
  if (appointment.status === 'Próximos') {
    return appointment.confirmed
      ? { label: 'Confirmada', tone: 'success' }
      : { label: 'Aguardando confirmação', tone: 'warning' };
  }
  return appointment.status === 'Realizados'
    ? { label: 'Realizada', tone: 'neutral' }
    : { label: 'Cancelada', tone: 'danger' };
}

export function StatusBadge({ appointment }: { appointment: Appointment }) {
  const { label, tone } = getStatusBadge(appointment);
  return <Badge tone={tone}>{label}</Badge>;
}

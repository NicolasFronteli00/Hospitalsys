import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import { Message } from '@/components/ui/Message';

interface TimeSlotPickerProps {
  slots: readonly string[];
  selected: string | null;
  /** horário ocupado (calculado com os dados do servidor): não aparece na lista */
  isTaken: (time: string) => boolean;
  onSelect: (time: string) => void;
}

export function TimeSlotPicker({ slots, selected, isTaken, onSelect }: TimeSlotPickerProps) {
  const freeSlots = slots.filter((time) => !isTaken(time));
  if (!freeSlots.length) return <Message>Não há horários livres neste dia. Escolha outro dia.</Message>;

  return (
    <Cluster>
      {freeSlots.map((time) => (
        <Button key={time} small variant={selected === time ? 'primary' : 'default'} onClick={() => onSelect(time)}>
          {time}
        </Button>
      ))}
    </Cluster>
  );
}

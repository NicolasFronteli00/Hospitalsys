import { WORKDAYS } from '@/constants/hospital';
import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import './form.css';

interface WeekdayPickerProps {
  selected: number[];
  onChange: (days: number[]) => void;
}

export function WeekdayPicker({ selected, onChange }: WeekdayPickerProps) {
  const toggle = (day: number) =>
    onChange(selected.includes(day) ? selected.filter((d) => d !== day) : [...selected, day].sort());

  return (
    <div className="weekday-picker">
      <span className="weekday-picker__title">Dias de atendimento</span>
      <Cluster>
        {WORKDAYS.map((day) => (
          <Button key={day.value} small variant={selected.includes(day.value) ? 'primary' : 'default'} aria-pressed={selected.includes(day.value)} onClick={() => toggle(day.value)}>
            {day.short}
          </Button>
        ))}
      </Cluster>
    </div>
  );
}

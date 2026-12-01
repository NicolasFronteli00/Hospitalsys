import { useState } from 'react';
import { SelectField } from '@/components/form/SelectField';
import { WeekdayPicker } from '@/components/form/WeekdayPicker';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { Message } from '@/components/ui/Message';
import { PageHeader } from '@/components/ui/PageHeader';
import { SHIFT_OPTIONS, SLOT_MINUTES_OPTIONS, UNIT_OPTIONS, shiftChoiceOf, shiftsOf } from '@/constants/hospital';
import { useApp } from '@/context/useApp';

export function DoctorSchedulePage() {
  const { currentDoctor, saveSchedule } = useApp();
  const firstTime = !currentDoctor || currentDoctor.weekdays.length === 0;
  const [weekdays, setWeekdays] = useState<number[]>(firstTime ? [1] : currentDoctor.weekdays);
  const [unit, setUnit] = useState(String(currentDoctor?.unitIndex ?? 0));
  const [shift, setShift] = useState<string>(shiftChoiceOf(currentDoctor?.shifts ?? [0, 1]));
  const [interval, setInterval] = useState(String(currentDoctor?.slotMinutes ?? 30));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const publish = async () => {
    if (!weekdays.length) return setError('Selecione ao menos um dia de atendimento.');
    setSaving(true);
    const failure = await saveSchedule(weekdays, Number(unit), shiftsOf(shift), Number(interval));
    setError(failure?.message ?? '');
    setSaving(false);
  };

  return (
    <>
      <PageHeader
        title="Definir escala"
        subtitle={
          firstTime
            ? 'Bem-vindo! Defina a unidade, os dias, o turno e o intervalo para aparecer na agenda dos pacientes.'
            : 'Os pacientes da unidade escolhida verão você só nos dias, no turno e no intervalo definidos aqui.'
        }
      />
      <Card size="narrow">
        <SelectField id="sch-unit" label="Unidade de atendimento" value={unit} options={UNIT_OPTIONS} onChange={setUnit} />
        <WeekdayPicker selected={weekdays} onChange={setWeekdays} />
        <SelectField id="sch-shift" label="Turno de atendimento" value={shift} options={SHIFT_OPTIONS} onChange={setShift} />
        <SelectField id="sch-interval" label="Intervalo entre consultas" value={interval} options={SLOT_MINUTES_OPTIONS} onChange={setInterval} />
        {error && <Message tone="error">{error}</Message>}
        <Cluster spaced>
          <Button variant="primary" disabled={saving} onClick={publish}>{saving ? 'Publicando…' : 'Publicar escala'}</Button>
        </Cluster>
      </Card>
    </>
  );
}

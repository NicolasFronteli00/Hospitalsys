import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import { PageHeader } from '@/components/ui/PageHeader';
import { useApp } from '@/context/useApp';

export function PatientHomePage() {
  const { userName, go } = useApp();
  return (
    <>
      <PageHeader
        title={`Olá, ${userName}. Boas-vindas ao portal integrado!`}
        subtitle="Excelência em inovação tecnológica, cuidado humanizado e medicina de precisão para você e sua família."
      />
      <p>Utilize o menu lateral à esquerda para acompanhar agendamentos e realizar novas marcações de forma segura.</p>
      <Cluster spaced>
        <Button variant="primary" onClick={() => go('scheduleSpecialty')}>Agendar consulta</Button>
        <Button onClick={() => go('myAppointments')}>Meus agendamentos</Button>
      </Cluster>
    </>
  );
}

import { AuthLayout } from '@/components/layout/AuthLayout';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { OptionButton } from '@/components/ui/OptionButton';
import { PageHeader } from '@/components/ui/PageHeader';
import { UNITS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';

export function UnitSelectPage() {
  const { chooseUnit } = useApp();
  return (
    <AuthLayout>
      <Card plain>
        <PageHeader title="Selecione a unidade" subtitle="Onde você vai atuar hoje?" />
        {UNITS.map((unit, index) => (
          <OptionButton key={unit} onClick={() => chooseUnit(index)}>
            <span>Unidade {unit}</span>
            <Badge tone="success">Aberta</Badge>
          </OptionButton>
        ))}
      </Card>
    </AuthLayout>
  );
}

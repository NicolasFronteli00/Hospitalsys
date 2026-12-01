import { Badge } from '@/components/ui/Badge';
import { Card, CardGrid } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { PageHeader } from '@/components/ui/PageHeader';
import { UNITS } from '@/constants/hospital';

export function UnitsPage() {
  return (
    <>
      <PageHeader title="Unidades" subtitle="Rede hospitalar ativa." />
      <CardGrid>
        {UNITS.map((unit) => (
          <Card key={unit}>
            <Cluster between>
              <b>Unidade {unit}</b>
              <Badge tone="success">Aberta</Badge>
            </Cluster>
          </Card>
        ))}
      </CardGrid>
    </>
  );
}

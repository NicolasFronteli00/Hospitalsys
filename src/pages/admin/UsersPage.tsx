import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Cluster } from '@/components/ui/Cluster';
import { DataTable } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { UNITS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';

export function UsersPage() {
  const { unitStaff, unitIndex, toggleStaff, go } = useApp();
  return (
    <>
      <Cluster between>
        <PageHeader title="Usuários" subtitle={`Equipe que atua na Unidade ${UNITS[unitIndex]}.`} />
        <Button variant="primary" onClick={() => go('newUser')}>Novo usuário</Button>
      </Cluster>
      {unitStaff.length ? (
        <DataTable
          headers={['Nome', 'Perfil', 'E-mail', 'Atua em', 'Situação', 'Ação']}
          rows={unitStaff.map((u) => ({
            key: u.id,
            cells: [
              u.name, u.profile, u.email,
              u.unitIndex === null ? 'Todas as unidades' : `Unidade ${UNITS[u.unitIndex]}`,
              <Badge key="s" tone={u.active ? 'success' : 'neutral'}>{u.active ? 'Ativo' : 'Inativo'}</Badge>,
              <Button key="a" small variant={u.active ? 'danger' : 'default'} onClick={() => toggleStaff(u.id)}>{u.active ? 'Desativar' : 'Ativar'}</Button>,
            ],
          }))}
        />
      ) : (
        <EmptyState>Nenhum integrante da equipe atua nesta unidade ainda.</EmptyState>
      )}
    </>
  );
}

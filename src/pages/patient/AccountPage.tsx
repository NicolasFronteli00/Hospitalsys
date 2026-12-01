import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { Field } from '@/components/form/Field';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardGrid } from '@/components/ui/Card';
import { Cluster } from '@/components/ui/Cluster';
import { EmptyState } from '@/components/ui/EmptyState';
import { LinkButton } from '@/components/ui/LinkButton';
import { Message } from '@/components/ui/Message';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { ACCOUNT_TAB_SLUGS, ROUTES, slugToTab } from '@/constants/routing';
import { useApp } from '@/context/useApp';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { buildNotifications } from '@/features/notifications/buildNotifications';
import { NotificationCard } from '@/features/notifications/NotificationCard';
import type { AccountTab } from '@/types';

const TABS: readonly AccountTab[] = ['Perfil', 'Convênios', 'Notificações'];
function ProfileTab() {
  const { me, saveProfile } = useApp();
  const [form, setForm] = useState({ name: me?.name ?? '', phone: me?.phone ?? '', email: me?.email ?? '', address: me?.address ?? '' });
  const [error, setError] = useState('');
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <Card size="narrow">
      <Field id="acc-name" label="Nome completo" value={form.name} onChange={set('name')} />
      <Field id="acc-phone" label="Telefone" type="tel" value={form.phone} onChange={set('phone')} />
      <Field id="acc-email" label="E-mail" type="email" value={form.email} onChange={set('email')} />
      <Field id="acc-address" label="Endereço" value={form.address} onChange={set('address')} />
      {error && <Message tone="error">{error}</Message>}
      <Cluster spaced><Button variant="primary" onClick={async () => setError((await saveProfile(form))?.message ?? '')}>Salvar alterações</Button></Cluster>
    </Card>
  );
}

function InsurancesTab() {
  const { me, removeInsurance, go } = useApp();
  const insurances = me?.insurances ?? [];
  if (!insurances.length) {
    return (
      <EmptyState>
        Nenhum convênio cadastrado.<br />
        <LinkButton onClick={() => go('newInsurance')}>Adicionar convênio</LinkButton>
      </EmptyState>
    );
  }
  return (
    <>
      <CardGrid>
        {insurances.map((ins) => (
          <Card key={ins.id}>
            <Cluster between>
              <span>
                <b>{ins.operator}</b><br />
                <small>{ins.plan || 'Plano não informado'} • carteirinha final {ins.cardLast4}</small>
              </span>
              <Cluster>
                <Badge tone="success">Ativa</Badge>
                <Button small variant="danger" onClick={() => removeInsurance(ins.id)}>Remover</Button>
              </Cluster>
            </Cluster>
          </Card>
        ))}
      </CardGrid>
      <Cluster spaced><Button variant="primary" onClick={() => go('newInsurance')}>Adicionar convênio</Button></Cluster>
    </>
  );
}

function NotificationsTab() {
  const { appointments, getDoctor, openAppointment } = useApp();
  const notifications = buildNotifications(appointments, getDoctor);
  if (!notifications.length) {
    return <EmptyState>Você ainda não tem notificações. Elas aparecem aqui quando você marca uma consulta.</EmptyState>;
  }
  return (
    <CardGrid>
      {notifications.map((n) => (
        <NotificationCard
          key={n.id}
          text={n.text}
          badge={n.badge}
          tone={n.tone}
          hint={n.hint}
          onOpen={() => openAppointment(n.appointmentId, n.target)}
        />
      ))}
    </CardGrid>
  );
}

export function AccountPage() {
  const { tab: slug } = useParams();
  const navigate = useNavigate();
  const activeTab = slugToTab(ACCOUNT_TAB_SLUGS, slug);
  useDocumentTitle(`Minha conta — ${activeTab ?? ''}`);
  if (!activeTab) return <Navigate to={`${ROUTES.account}/${ACCOUNT_TAB_SLUGS.Perfil}`} replace />;

  return (
    <>
      <PageHeader title="Minha conta" subtitle="Seus dados e preferências." />
      <Tabs tabs={TABS} active={activeTab} onChange={(tab) => navigate(`${ROUTES.account}/${ACCOUNT_TAB_SLUGS[tab]}`)} />
      {activeTab === 'Perfil' && <ProfileTab />}
      {activeTab === 'Convênios' && <InsurancesTab />}
      {activeTab === 'Notificações' && <NotificationsTab />}
    </>
  );
}

import { NavLink, Outlet } from 'react-router-dom';
import { NAV_ITEMS, ROLE_LABELS } from '@/constants/navigation';
import { UNITS } from '@/constants/hospital';
import { useApp } from '@/context/useApp';
import { CancelAppointmentModal } from '@/features/appointments/CancelAppointmentModal';
import { cx } from '@/utils/classNames';
import { getInitials } from '@/utils/format';
import { Button } from '@/components/ui/Button';
import './AppShell.css';

export function AppShell() {
  const { role, logout, userName, unitIndex, changeUnit } = useApp();
  if (!role) return null;
  const roleLabel = ROLE_LABELS[role];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar__brand">＋ Hospital HealthTech</div>
        <nav className="sidebar__nav">
          {NAV_ITEMS[role].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => cx('sidebar__link', isActive && 'sidebar__link--active')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__user">
          <div className="avatar">{getInitials(userName)}</div>
          <div className="sidebar__user-info">
            <b>{userName}</b>
            <small className="sidebar__user-role">{roleLabel}</small>
          </div>
        </div>
      </aside>

      <div className="app__content">
        <div className="topbar">
          <div className="topbar__group">
            <b className="topbar__label">Unidade ativa:</b>
            {role === 'doctor' ? (
              <span className="topbar__unit" title="A unidade vem da sua escala (Definir escala)">Unidade {UNITS[unitIndex]}</span>
            ) : (
              <select className="topbar__select" aria-label="Unidade ativa" value={unitIndex} onChange={(e) => changeUnit(Number(e.target.value))}>
                {UNITS.map((unit, i) => <option key={unit} value={i}>Unidade {unit}</option>)}
              </select>
            )}
          </div>
          <div className="topbar__group">
            <span className="topbar__label">Perfil: {roleLabel}</span>
            <Button small onClick={logout}>Sair</Button>
          </div>
        </div>
        <main className="app__main"><Outlet /></main>
      </div>
      <CancelAppointmentModal />
    </div>
  );
}

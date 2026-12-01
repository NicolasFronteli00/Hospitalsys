import { Badge, type BadgeTone } from '@/components/ui/Badge';
import './NotificationCard.css';

interface NotificationCardProps {
  text: string;
  badge: string;
  tone: BadgeTone;
  hint: string;
  onOpen: () => void;
}

/** Notificação clicável: abre a tela relacionada (ex.: a confirmação da consulta). */
export function NotificationCard({ text, badge, tone, hint, onOpen }: NotificationCardProps) {
  return (
    <button type="button" className="notification" onClick={onOpen}>
      <span className="notification__body">
        <span className="notification__text">{text}</span>
        <span className="notification__hint">{hint} →</span>
      </span>
      <Badge tone={tone}>{badge}</Badge>
    </button>
  );
}

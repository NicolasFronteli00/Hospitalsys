import { Message } from '@/components/ui/Message';
import './BootScreen.css';

/** Mostrada enquanto a sessão salva é restaurada. */
export function BootScreen() {
  return (
    <div className="boot">
      <Message>Carregando…</Message>
    </div>
  );
}

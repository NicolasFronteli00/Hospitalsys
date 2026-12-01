import type { ButtonHTMLAttributes } from 'react';
import './LinkButton.css';

export function LinkButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className="link-button" {...props} />;
}

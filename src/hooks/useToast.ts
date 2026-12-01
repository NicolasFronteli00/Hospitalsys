import { useCallback, useEffect, useRef, useState } from 'react';

export function useToast(duration = 2400) {
  const [message, setMessage] = useState('');
  const timer = useRef<number>();

  const showToast = useCallback((text: string, ms: number = duration) => {
    setMessage(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(''), ms);
  }, [duration]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { message, showToast };
}

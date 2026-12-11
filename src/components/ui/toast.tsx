import * as React from 'react';
import { cn } from '../../lib/utils';

type ToastMessage = { id: number; title: string; description?: string; variant?: 'default' | 'success' | 'warning' | 'destructive' };
type ToastContextValue = { toast: (message: Omit<ToastMessage, 'id'>) => void };
const ToastContext = React.createContext<ToastContextValue | null>(null);
let nextToastId = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = React.useState<ToastMessage[]>([]);
  const toast = React.useCallback((message: Omit<ToastMessage, 'id'>) => {
    const id = ++nextToastId;
    setMessages(current => [...current, { ...message, id }].slice(-4));
    window.setTimeout(() => setMessages(current => current.filter(item => item.id !== id)), 5000);
  }, []);
  return <ToastContext.Provider value={{ toast }}>{children}<div className="ui-toast-viewport" aria-live="polite" aria-relevant="additions text">
    {messages.map(message => <div key={message.id} className={cn('ui-toast', message.variant && `ui-toast-${message.variant}`)} role="status">
      <strong>{message.title}</strong>{message.description && <p>{message.description}</p>}
      <button type="button" aria-label={`Dismiss ${message.title}`} onClick={() => setMessages(current => current.filter(item => item.id !== message.id))}>×</button>
    </div>)}
  </div></ToastContext.Provider>;
}

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider.');
  return context.toast;
}

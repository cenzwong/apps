import * as React from 'react';
import { cn } from '../../lib/utils';

export type DialogProps = Omit<React.ComponentProps<'dialog'>, 'open'> & { open: boolean; onOpenChange: (open: boolean) => void };

export const Dialog = React.forwardRef<HTMLDialogElement, DialogProps>(function Dialog({ open, onOpenChange, className, onCancel, onClose, onClick, ...props }, forwardedRef) {
  const localRef = React.useRef<HTMLDialogElement>(null);
  React.useImperativeHandle(forwardedRef, () => localRef.current as HTMLDialogElement);
  React.useEffect(() => {
    const dialog = localRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  // biome-ignore lint/a11y/useKeyWithClickEvents: Native dialogs close from Escape and include explicit keyboard-accessible close controls; this click handles only the backdrop.
  return <dialog ref={localRef} className={cn('ui-dialog', className)} onCancel={event => { onCancel?.(event); if (!event.defaultPrevented) { event.preventDefault(); onOpenChange(false); } }}
    onClose={event => { onClose?.(event); if (open) onOpenChange(false); }}
    onClick={event => { onClick?.(event); if (event.target === event.currentTarget) onOpenChange(false); }} {...props} />;
});

export function DialogHeader({ className, ...props }: React.ComponentProps<'header'>) { return <header className={cn('ui-dialog-header', className)} {...props} />; }
export function DialogTitle({ className, ...props }: React.ComponentProps<'h2'>) { return <h2 className={cn('ui-dialog-title', className)} {...props} />; }
export function DialogDescription({ className, ...props }: React.ComponentProps<'p'>) { return <p className={cn('ui-dialog-description', className)} {...props} />; }

import type * as React from 'react';
import { Dialog, type DialogProps } from './dialog';
import { cn } from '../../lib/utils';

export function AlertDialog({ className, ...props }: DialogProps) { return <Dialog role="alertdialog" className={cn('ui-alert-dialog', className)} {...props} />; }
export function AlertDialogActions({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('ui-alert-dialog-actions', className)} {...props} />; }

import type * as React from 'react';
import { Dialog, type DialogProps } from './dialog';

export function Sheet({ className, ...props }: DialogProps) { return <Dialog className={`ui-sheet ${className ?? ''}`} {...props} />; }
export function SheetContent({ className, ...props }: React.ComponentProps<'div'>) { return <div className={`ui-sheet-content ${className ?? ''}`} {...props} />; }

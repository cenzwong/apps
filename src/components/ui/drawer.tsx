import type * as React from 'react';
import { Dialog, type DialogProps } from './dialog';

export function Drawer({ className, ...props }: DialogProps) { return <Dialog className={`ui-drawer ${className ?? ''}`} {...props} />; }
export function DrawerContent({ className, ...props }: React.ComponentProps<'div'>) { return <div className={`ui-drawer-content ${className ?? ''}`} {...props} />; }

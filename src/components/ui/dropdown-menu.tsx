import type * as React from 'react';
import { cn } from '../../lib/utils';

export function DropdownMenu({ className, ...props }: React.ComponentProps<'details'>) { return <details className={cn('ui-dropdown-menu', className)} {...props} />; }
export function DropdownMenuTrigger({ className, ...props }: React.ComponentProps<'summary'>) { return <summary className={cn('ui-dropdown-trigger', className)} {...props} />; }
export function DropdownMenuContent({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('ui-dropdown-content', className)} {...props} />; }
export function DropdownMenuItem({ className, ...props }: React.ComponentProps<'button'>) { return <button type="button" className={cn('ui-dropdown-item', className)} {...props} />; }

import type * as React from 'react';
import { cn } from '../../lib/utils';

export function Popover({ className, ...props }: React.ComponentProps<'details'>) { return <details className={cn('ui-popover', className)} {...props} />; }
export function PopoverTrigger({ className, ...props }: React.ComponentProps<'summary'>) { return <summary className={cn('ui-popover-trigger', className)} {...props} />; }
export function PopoverContent({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('ui-popover-content', className)} {...props} />; }

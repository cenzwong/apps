import type * as React from 'react';
import { cn } from '../../lib/utils';

export function ScrollArea({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('ui-scroll-area', className)} {...props} />; }

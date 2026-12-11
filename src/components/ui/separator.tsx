import type * as React from 'react';
import { cn } from '../../lib/utils';

export function Separator({ className, orientation = 'horizontal', decorative = true, ...props }: React.ComponentProps<'hr'> & {
  orientation?: 'horizontal' | 'vertical'; decorative?: boolean;
}) {
  return <hr role={decorative ? 'presentation' : 'separator'} aria-orientation={decorative ? undefined : orientation}
    className={cn('ui-separator', `is-${orientation}`, className)} {...props} />;
}

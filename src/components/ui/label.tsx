import type * as React from 'react';
import { cn } from '../../lib/utils';

export function Label({ className, ...props }: React.ComponentProps<'label'>) {
  // biome-ignore lint/a11y/noLabelWithoutControl: This reusable label forwards htmlFor or wraps the caller's associated control.
  return <label className={cn('ui-label', className)} {...props} />;
}

import * as React from 'react';
import { cn } from '../../lib/utils';

export const Checkbox = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(function Checkbox({ className, type: _type, ...props }, ref) {
  return <input ref={ref} type="checkbox" className={cn('ui-checkbox', className)} {...props} />;
});

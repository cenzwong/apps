import * as React from 'react';
import { cn } from '../../lib/utils';

export type InputProps = React.ComponentProps<'input'> & { invalid?: boolean };

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input({ className, invalid, ...props }, ref) {
  return <input ref={ref} className={cn('ui-input', className)} aria-invalid={invalid || props['aria-invalid'] || undefined} {...props} />;
});

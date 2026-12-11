import * as React from 'react';
import { cn } from '../../lib/utils';

export type TextareaProps = React.ComponentProps<'textarea'> & { invalid?: boolean };

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ className, invalid, ...props }, ref) {
  return <textarea ref={ref} className={cn('ui-textarea', className)} aria-invalid={invalid || props['aria-invalid'] || undefined} {...props} />;
});

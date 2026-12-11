import type * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const alertStyles = cva('ui-alert', { variants: { variant: {
  default: 'ui-alert-default', information: 'ui-alert-information', success: 'ui-alert-success', warning: 'ui-alert-warning', destructive: 'ui-alert-destructive'
} }, defaultVariants: { variant: 'default' } });

export function Alert({ className, variant, ...props }: React.ComponentProps<'div'> & VariantProps<typeof alertStyles>) {
  return <div role={variant === 'destructive' ? 'alert' : 'status'} className={cn(alertStyles({ variant }), className)} {...props} />;
}
export function AlertTitle({ className, ...props }: React.ComponentProps<'h3'>) { return <h3 className={cn('ui-alert-title', className)} {...props} />; }
export function AlertDescription({ className, ...props }: React.ComponentProps<'p'>) { return <p className={cn('ui-alert-description', className)} {...props} />; }

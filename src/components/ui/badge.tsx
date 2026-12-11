import type * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeStyles = cva('ui-badge', { variants: { variant: {
  default: 'ui-badge-default', secondary: 'ui-badge-secondary', outline: 'ui-badge-outline',
  success: 'ui-badge-success', warning: 'ui-badge-warning', destructive: 'ui-badge-destructive'
} }, defaultVariants: { variant: 'default' } });

export function Badge({ className, variant, ...props }: React.ComponentProps<'span'> & VariantProps<typeof badgeStyles>) {
  return <span className={cn(badgeStyles({ variant }), className)} {...props} />;
}

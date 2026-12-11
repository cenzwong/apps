import type * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva('ui-button inline-flex min-h-[var(--density-control)] items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50', {
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground hover:opacity-90',
      secondary: 'bg-secondary text-foreground hover:bg-accent',
      outline: 'border border-input bg-transparent text-foreground hover:bg-accent',
      ghost: 'text-foreground hover:bg-accent',
      destructive: 'bg-destructive text-background hover:opacity-90',
      link: 'text-primary underline-offset-4 hover:underline'
    },
    size: { default: 'px-4', small: 'px-3', icon: 'min-w-11 px-0' }
  },
  defaultVariants: { variant: 'default', size: 'default' }
});

type ButtonBaseProps = VariantProps<typeof buttonVariants> & { className?: string };
type ButtonElementProps = ButtonBaseProps & React.ComponentPropsWithoutRef<'button'> & { href?: never; loading?: boolean };
type ButtonLinkProps = ButtonBaseProps & React.ComponentPropsWithoutRef<'a'> & { href: string; loading?: never };
export type ButtonProps = ButtonElementProps | ButtonLinkProps;

function Button(props: ButtonProps) {
  const classes = cn(buttonVariants({ variant: props.variant, size: props.size, className: props.className }));
  if (props.href !== undefined) {
    const { href, className: _className, variant: _variant, size: _size, ...linkProps } = props;
    return <a href={href} className={classes} {...linkProps} />;
  }

  const { className: _className, variant: _variant, size: _size, type = 'button', loading = false, disabled, children, 'aria-busy': ariaBusy, ...buttonProps } = props as ButtonElementProps;
  return <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || ariaBusy || undefined} {...buttonProps}>
    {loading && <span className="ui-button-spinner" aria-hidden="true" />}{children}
  </button>;
}

export { Button, buttonVariants };

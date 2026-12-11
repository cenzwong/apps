import * as React from 'react';
import { cn } from '../../lib/utils';

export type SwitchProps = Omit<React.ComponentProps<'button'>, 'onChange'> & {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(function Switch({ checked = false, onCheckedChange, className, disabled, ...props }, ref) {
  return <button ref={ref} type="button" role="switch" aria-checked={checked} disabled={disabled}
    className={cn('ui-switch', checked && 'is-checked', className)} onClick={() => onCheckedChange?.(!checked)} {...props}>
    <span className="ui-switch-thumb" />
  </button>;
});

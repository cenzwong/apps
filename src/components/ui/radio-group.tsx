import * as React from 'react';
import { cn } from '../../lib/utils';

type RadioContextValue = { name: string; value?: string; onValueChange?: (value: string) => void; disabled?: boolean };
const RadioContext = React.createContext<RadioContextValue | null>(null);

export function RadioGroup({ name, value, onValueChange, disabled, className, children, ...props }: Omit<React.ComponentProps<'fieldset'>, 'value' | 'onChange'> & {
  name: string; value?: string; onValueChange?: (value: string) => void; disabled?: boolean;
}) {
  return <RadioContext.Provider value={{ name, value, onValueChange, disabled }}>
    <fieldset className={cn('ui-radio-group', className)} disabled={disabled} {...props}>{children}</fieldset>
  </RadioContext.Provider>;
}

export function RadioGroupItem({ value, className, ...props }: Omit<React.ComponentProps<'input'>, 'type' | 'name' | 'value' | 'onChange'> & { value: string }) {
  const context = React.useContext(RadioContext);
  if (!context) throw new Error('RadioGroupItem must be rendered inside RadioGroup.');
  return <input type="radio" name={context.name} value={value} checked={context.value === value} disabled={context.disabled || props.disabled}
    className={cn('ui-radio', className)} onChange={() => context.onValueChange?.(value)} {...props} />;
}

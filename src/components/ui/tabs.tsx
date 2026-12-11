import * as React from 'react';
import { cn } from '../../lib/utils';

type TabsContextValue = { value: string; setValue: (value: string) => void; id: string };
const TabsContext = React.createContext<TabsContextValue | null>(null);
function useTabs() { const value = React.useContext(TabsContext); if (!value) throw new Error('Tabs parts must be rendered inside Tabs.'); return value; }

export function Tabs({ value: controlled, defaultValue = '', onValueChange, className, children, ...props }: Omit<React.ComponentProps<'div'>, 'defaultValue'> & {
  value?: string; defaultValue?: string; onValueChange?: (value: string) => void;
}) {
  const [localValue, setLocalValue] = React.useState(defaultValue);
  const value = controlled ?? localValue;
  const id = React.useId();
  const setValue = (next: string) => { if (controlled === undefined) setLocalValue(next); onValueChange?.(next); };
  return <TabsContext.Provider value={{ value, setValue, id }}><div className={cn('ui-tabs', className)} {...props}>{children}</div></TabsContext.Provider>;
}

export function TabsList({ className, ...props }: React.ComponentProps<'div'>) {
  return <div role="tablist" className={cn('ui-tabs-list', className)} {...props} />;
}

export function TabsTrigger({ value, className, onClick, onKeyDown, ...props }: React.ComponentProps<'button'> & { value: string }) {
  const tabs = useTabs();
  const active = tabs.value === value;
  const tabId = `${tabs.id}-tab-${value}`;
  const panelId = `${tabs.id}-panel-${value}`;
  return <button type="button" role="tab" id={tabId} aria-selected={active} aria-controls={panelId} tabIndex={active ? 0 : -1}
    className={cn('ui-tabs-trigger', active && 'is-active', className)} onClick={event => { onClick?.(event); tabs.setValue(value); }}
    onKeyDown={event => {
      onKeyDown?.(event);
      if (event.defaultPrevented || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      const triggers = [...(event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [])];
      if (!triggers.length) return;
      event.preventDefault();
      const index = triggers.indexOf(event.currentTarget);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? triggers.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + triggers.length) % triggers.length;
      triggers[next].focus();
      triggers[next].click();
    }} {...props} />;
}

export function TabsContent({ value, className, ...props }: React.ComponentProps<'div'> & { value: string }) {
  const tabs = useTabs();
  const panel = <div role="tabpanel" id={`${tabs.id}-panel-${value}`} aria-labelledby={`${tabs.id}-tab-${value}`}
    hidden={tabs.value !== value} tabIndex={0} className={cn('ui-tabs-content', className)} {...props} />;
  return panel;
}

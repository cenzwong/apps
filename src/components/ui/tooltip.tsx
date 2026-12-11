import type * as React from 'react';
import { cn } from '../../lib/utils';

export function Tooltip({ text, children, className }: { text: string; children: React.ReactNode; className?: string }) {
  return <span className={cn('ui-tooltip', className)} title={text}>{children}<span className="visually-hidden">{text}</span></span>;
}

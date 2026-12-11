import type * as React from 'react';
import { cn } from '../../lib/utils';

export function Accordion({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('ui-accordion', className)} {...props} />; }
export function AccordionItem({ className, ...props }: React.ComponentProps<'details'>) { return <details className={cn('ui-accordion-item', className)} {...props} />; }
export function AccordionTrigger({ className, ...props }: React.ComponentProps<'summary'>) { return <summary className={cn('ui-accordion-trigger', className)} {...props} />; }
export function AccordionContent({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('ui-accordion-content', className)} {...props} />; }

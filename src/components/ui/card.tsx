import type * as React from 'react';
import { cn } from '../../lib/utils';

export function Card({ className, ...props }: React.ComponentProps<'section'>) { return <section className={cn('ui-card', className)} {...props} />; }
export function CardHeader({ className, ...props }: React.ComponentProps<'header'>) { return <header className={cn('ui-card-header', className)} {...props} />; }
export function CardTitle({ className, ...props }: React.ComponentProps<'h2'>) { return <h2 className={cn('ui-card-title', className)} {...props} />; }
export function CardDescription({ className, ...props }: React.ComponentProps<'p'>) { return <p className={cn('ui-card-description', className)} {...props} />; }
export function CardContent({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('ui-card-content', className)} {...props} />; }
export function CardFooter({ className, ...props }: React.ComponentProps<'footer'>) { return <footer className={cn('ui-card-footer', className)} {...props} />; }

import type * as React from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { cn } from '../../lib/utils';

export function InputWithSuffix({ id, label, suffix, className, ...props }: React.ComponentProps<typeof Input> & {
  id: string; label: string; suffix: string; className?: string;
}) {
  return <div className={cn('input-with-suffix', className)}>
    <Label htmlFor={id}>{label}</Label><div className="input-suffix-control"><Input id={id} {...props} /><span>{suffix}</span></div>
  </div>;
}

export function FormSection({ title, description, children, className }: {
  title: string; description?: string; children: React.ReactNode; className?: string;
}) {
  return <fieldset className={cn('form-section', className)}><legend>{title}</legend>{description && <p>{description}</p>}{children}</fieldset>;
}

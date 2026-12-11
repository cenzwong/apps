import * as React from 'react';
import { cn } from '../../lib/utils';

export type MetricTone = 'neutral' | 'information' | 'positive' | 'warning' | 'negative';

export function StatGrid({ children, className, columns = 2 }: React.ComponentProps<'div'> & { columns?: 2 | 3 | 4 }) {
  return <div className={cn('stat-grid', `is-${columns}-columns`, className)}>{children}</div>;
}

export function MetricCard({ label, value, unit, description, tone = 'neutral', className }: {
  label: string; value: React.ReactNode; unit?: string; description?: string; tone?: MetricTone; className?: string;
}) {
  return <section className={cn('metric-card', `tone-${tone}`, className)} aria-label={`${label}: ${typeof value === 'string' || typeof value === 'number' ? value : ''} ${unit ?? ''}`.trim()}>
    <p>{label}</p><strong>{value}{unit && <span>{unit}</span>}</strong>{description && <small>{description}</small>}
  </section>;
}

export function ResultCard({ label, value, unit, description, children, className }: {
  label: string; value: React.ReactNode; unit?: string; description?: string; children?: React.ReactNode; className?: string;
}) {
  return <section className={cn('result-card', className)}>
    <p className="result-card-label">{label}</p><p className="result-card-value">{value}{unit && <span>{unit}</span>}</p>
    {description && <p className="result-card-description">{description}</p>}{children}
  </section>;
}

export function ChartPanel({ title, description, summary, children, className }: {
  title: string; description?: string; summary?: string; children: React.ReactNode; className?: string;
}) {
  const titleId = React.useId();
  return <section className={cn('chart-panel console-panel', className)} aria-labelledby={titleId}>
    <header className="chart-panel-header"><h3 id={titleId}>{title}</h3>{description && <p>{description}</p>}</header>
    <div className="chart-panel-content">{children}</div>
    {summary && <p className="chart-panel-summary">{summary}</p>}
  </section>;
}

export function KeyValueList({ items, className }: { items: Array<{ label: string; value: React.ReactNode }>; className?: string }) {
  return <dl className={cn('key-value-list', className)}>{items.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>;
}

export function BreakdownPanel({ title, items, className }: { title: string; items: Array<{ label: string; value: React.ReactNode }>; className?: string }) {
  return <section className={cn('breakdown-panel', className)}><h3>{title}</h3><KeyValueList items={items} /></section>;
}

export function EmptyState({ title, description, action, className }: { title: string; description?: string; action?: React.ReactNode; className?: string }) {
  return <section className={cn('empty-state', className)} role="status"><h2>{title}</h2>{description && <p>{description}</p>}{action}</section>;
}

export function ErrorState({ title = 'Something went wrong', description, action, className }: { title?: string; description: string; action?: React.ReactNode; className?: string }) {
  return <section className={cn('error-state', className)} role="alert"><h2>{title}</h2><p>{description}</p>{action}</section>;
}

export function LoadingState({ label = 'Loading…', className }: { label?: string; className?: string }) {
  return <div className={cn('loading-state', className)} role="status" aria-live="polite"><span className="loading-indicator" aria-hidden="true" />{label}</div>;
}

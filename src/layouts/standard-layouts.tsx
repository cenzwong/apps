import type * as React from 'react';
import { cn } from '../lib/utils';

export function CalculatorLayout({ inputs, result, breakdown, className }: {
  inputs: React.ReactNode; result: React.ReactNode; breakdown?: React.ReactNode; className?: string;
}) {
  return <div className={cn('calculator-layout standard-calculator-layout', className)}>
    <div className="calculator-layout-inputs">{inputs}</div>
    <div className="calculator-layout-result">{result}</div>
    {breakdown && <div className="calculator-layout-breakdown">{breakdown}</div>}
  </div>;
}

export function DashboardLayout({ filters, metrics, charts, table, className }: {
  filters?: React.ReactNode; metrics?: React.ReactNode; charts?: React.ReactNode; table?: React.ReactNode; className?: string;
}) {
  return <div className={cn('dashboard-layout', className)}>
    {filters && <section className="dashboard-filters" aria-label="Dashboard filters">{filters}</section>}
    {metrics && <section className="dashboard-metrics" aria-label="Key metrics">{metrics}</section>}
    {charts && <section className="dashboard-charts" aria-label="Charts">{charts}</section>}
    {table && <section className="dashboard-table" aria-label="Detailed data">{table}</section>}
  </div>;
}

export function ExplorerLayout({ filters, results, details, className }: {
  filters: React.ReactNode; results: React.ReactNode; details?: React.ReactNode; className?: string;
}) {
  return <div className={cn('explorer-layout', className)}><aside className="explorer-filters">{filters}</aside>
    <section className="explorer-results" aria-label="Results">{results}</section>
    {details && <aside className="explorer-details">{details}</aside>}
  </div>;
}

export function WorkspaceLayout({ tools, canvas, inspector, className }: {
  tools?: React.ReactNode; canvas: React.ReactNode; inspector?: React.ReactNode; className?: string;
}) {
  return <div className={cn('workspace-layout', className)}>
    {tools && <aside className="workspace-tools" aria-label="Workspace tools">{tools}</aside>}
    <section className="workspace-canvas" aria-label="Workspace">{canvas}</section>
    {inspector && <aside className="workspace-inspector" aria-label="Inspector">{inspector}</aside>}
  </div>;
}

export function UtilityLayout({ controls, output, className }: { controls: React.ReactNode; output?: React.ReactNode; className?: string }) {
  return <div className={cn('utility-layout', className)}><section className="utility-controls">{controls}</section>
    {output && <section className="utility-output" aria-label="Output">{output}</section>}
  </div>;
}

export function ContentLayout({ children, className }: React.ComponentProps<'article'>) {
  return <article className={cn('content-layout', className)}>{children}</article>;
}

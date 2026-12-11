import * as React from 'react';
import { cn } from '../../lib/utils';

export type CommandOption = { value: string; label: string; description?: string };

export function Command({ options, onSelect, placeholder = 'Search…', className, label = 'Search commands' }: {
  options: CommandOption[]; onSelect: (option: CommandOption) => void; placeholder?: string; className?: string; label?: string;
}) {
  const [query, setQuery] = React.useState('');
  const filtered = options.filter(option => `${option.label} ${option.description ?? ''} ${option.value}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  return <div className={cn('ui-command', className)}>
    <input role="combobox" aria-label={label} aria-expanded="true" aria-autocomplete="list" aria-controls="ui-command-options"
      value={query} onChange={event => setQuery(event.currentTarget.value)} placeholder={placeholder} />
    <div id="ui-command-options" role="listbox" aria-label="Matching commands">
      {filtered.map(option => <button key={option.value} type="button" role="option" aria-selected="false" onClick={() => onSelect(option)}><strong>{option.label}</strong>{option.description && <span>{option.description}</span>}</button>)}
    </div>
    {!filtered.length && <p className="ui-command-empty" role="status">No matching commands.</p>}
  </div>;
}

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Dialog } from '../../components/ui/dialog';
import {
  canPlace, createPresetWidgets, exportGridLayout, findSpace, formatGridUnit, gridPresets,
  type GridSnapshot, type GridWidget, type WidgetPatch, type WidgetType, widgetTypes
} from './domain/layout';

type DragState = {
  id: string;
  mode: 'move' | 'resize';
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  w: number;
  h: number;
  stepX: number;
  stepY: number;
  before: GridSnapshot;
  changed: boolean;
};

function snapshot(widgets: GridWidget[], selectedId: string | null, presetIndex: number): GridSnapshot {
  return { widgets: structuredClone(widgets), selectedId, presetIndex };
}

function PresetPreview({ index, count }: { index: number; count: number }) {
  return <span className={`grid-studio-preset-preview preset-${index + 1}`} aria-hidden="true">
    {Array.from({ length: count }, (_, slot) => slot + 1).map(tile => <span key={tile} />)}
  </span>;
}

function Stepper({ label, value, onChange }: { label: string; value: number; onChange: (delta: number) => void }) {
  return <div className="grid-studio-stepper">
    <Button variant="secondary" size="small" aria-label={`Reduce ${label}`} onClick={() => onChange(-1)}>−</Button>
    <output aria-label={`${label} value`}>{formatGridUnit(value / 2)}</output>
    <Button variant="secondary" size="small" aria-label={`Increase ${label}`} onClick={() => onChange(1)}>＋</Button>
  </div>;
}

function WidgetInspector({
  widget, onPatch, onDuplicate, onRemove
}: {
  widget: GridWidget | undefined;
  onPatch: (patch: WidgetPatch) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}) {
  if (!widget) return <>
    <p className="grid-studio-empty">Select a tile in the iPhone preview to edit its type, size and position.</p>
    <div className="grid-studio-divider" />
    <p className="hint">The 12 × 6 placement canvas represents a 6 × 3 logical layout. Unused cells may stay empty.</p>
  </>;

  const step = (key: 'x' | 'y' | 'w' | 'h', delta: number) => onPatch({ [key]: widget[key] + delta });
  return <>
    <div className="grid-studio-fields">
      <div className="grid-studio-field"><label htmlFor="grid-widget-type">Widget type</label>
        <select id="grid-widget-type" value={widget.type} onChange={event => {
          const type = event.currentTarget.value as WidgetType;
          onPatch({ type, label: widgetTypes[type].label });
        }}>{Object.entries(widgetTypes).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select>
      </div>
      <div className="grid-studio-field"><label htmlFor="grid-widget-label">Display name</label>
        <input id="grid-widget-label" maxLength={32} value={widget.label} onChange={event => onPatch({ label: event.currentTarget.value })} />
      </div>
      <div className="grid-studio-field"><span className="grid-studio-field-label">Width (units)</span><Stepper label="width" value={widget.w} onChange={delta => step('w', delta)} /></div>
      <div className="grid-studio-field"><span className="grid-studio-field-label">Height (units)</span><Stepper label="height" value={widget.h} onChange={delta => step('h', delta)} /></div>
      <div className="grid-studio-field"><span className="grid-studio-field-label">X position (units)</span><Stepper label="x position" value={widget.x} onChange={delta => step('x', delta)} /></div>
      <div className="grid-studio-field"><span className="grid-studio-field-label">Y position (units)</span><Stepper label="y position" value={widget.y} onChange={delta => step('y', delta)} /></div>
    </div>
    <div className="grid-studio-divider" />
    <Button variant="outline" className="grid-studio-full" onClick={onDuplicate}>⧉ Duplicate tile</Button>
    <Button variant="destructive" className="grid-studio-full" onClick={onRemove}>⌫ Remove tile</Button>
    <p className="hint">Values adjust by 0.5 unit per step. Tiles cannot overlap or leave the screen.</p>
  </>;
}

export default function App() {
  const nextWidgetId = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [widgets, setWidgets] = useState<GridWidget[]>(() => createPresetWidgets(0, () => `tile-${++nextWidgetId.current}`));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [presetIndex, setPresetIndex] = useState(0);
  const [wireframe, setWireframe] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [darkPreview, setDarkPreview] = useState(false);
  const [history, setHistory] = useState<GridSnapshot[]>([]);
  const [toast, setToast] = useState('');
  const [exportOpen, setExportOpen] = useState(false);
  const [exportText, setExportText] = useState('');
  const exportRef = useRef<HTMLTextAreaElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const selectedWidget = widgets.find(widget => widget.id === selectedId);

  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2200);
  };
  const remember = () => setHistory(current => [...current.slice(-49), snapshot(widgets, selectedId, presetIndex)]);
  const applyPreset = (index: number) => {
    remember();
    setPresetIndex(index);
    setWidgets(createPresetWidgets(index, () => `tile-${++nextWidgetId.current}`));
    setSelectedId(null);
  };
  const patchWidget = (patch: WidgetPatch, options: { remember?: boolean } = {}) => {
    if (!selectedWidget) return false;
    const candidate = { ...selectedWidget, ...patch };
    if (!canPlace(candidate, widgets, selectedWidget.id)) {
      notify('No space there — try another position or size.');
      return false;
    }
    if (options.remember !== false) remember();
    setWidgets(current => current.map(widget => widget.id === selectedWidget.id ? { ...widget, ...patch } : widget));
    if (Object.keys(patch).some(key => key !== 'label')) setPresetIndex(-1);
    return true;
  };
  const undo = () => {
    const previous = history.at(-1);
    if (!previous) { notify('Nothing to undo.'); return; }
    setHistory(current => current.slice(0, -1));
    setWidgets(previous.widgets);
    setSelectedId(previous.selectedId);
    setPresetIndex(previous.presetIndex);
  };
  const addWidget = () => {
    const sizes: Array<[number, number]> = [[4, 2], [3, 2], [2, 2], [2, 1], [1, 1]];
    let placement: { x: number; y: number } | null = null;
    let size: [number, number] = [4, 2];
    for (const candidate of sizes) {
      placement = findSpace(widgets, candidate[0], candidate[1]);
      if (placement) { size = candidate; break; }
    }
    if (!placement) { notify('No free cells. Resize or remove another tile.'); return; }
    remember();
    const widget: GridWidget = { id: `tile-${++nextWidgetId.current}`, type: 'blank', label: 'New widget', ...placement, w: size[0], h: size[1] };
    setWidgets(current => [...current, widget]);
    setSelectedId(widget.id);
    setPresetIndex(-1);
  };
  const removeWidget = () => {
    if (!selectedWidget) return;
    remember();
    setWidgets(current => current.filter(widget => widget.id !== selectedWidget.id));
    setSelectedId(null);
    setPresetIndex(-1);
  };
  const duplicateWidget = () => {
    if (!selectedWidget) return;
    const placement = findSpace(widgets, selectedWidget.w, selectedWidget.h);
    if (!placement) { notify('No room for another tile of this size.'); return; }
    remember();
    const copy = { ...selectedWidget, id: `tile-${++nextWidgetId.current}`, ...placement };
    setWidgets(current => [...current, copy]);
    setSelectedId(copy.id);
    setPresetIndex(-1);
  };
  const openExport = () => {
    setExportText(JSON.stringify(exportGridLayout(widgets), null, 2));
    setExportOpen(true);
    requestAnimationFrame(() => { exportRef.current?.focus(); exportRef.current?.select(); });
  };
  const copyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportText);
      notify('JSON copied to clipboard.');
      setExportOpen(false);
    } catch {
      exportRef.current?.focus();
      exportRef.current?.select();
      notify('Layout selected — copy it to the clipboard.');
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>, widget: GridWidget) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.preventDefault();
    setSelectedId(widget.id);
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const styles = getComputedStyle(stage);
    const gapX = Number.parseFloat(styles.columnGap) || 0;
    const gapY = Number.parseFloat(styles.rowGap) || 0;
    dragRef.current = {
      id: widget.id,
      mode: (event.target as HTMLElement).closest('[data-resize]') ? 'resize' : 'move',
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: widget.x,
      y: widget.y,
      w: widget.w,
      h: widget.h,
      stepX: (rect.width - gapX * 11) / 12 + gapX,
      stepY: (rect.height - gapY * 5) / 6 + gapY,
      before: snapshot(widgets, selectedId, presetIndex),
      changed: false
    };
    stage.setPointerCapture(event.pointerId);
  };
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const widget = widgets.find(item => item.id === drag.id);
    if (!widget) return;
    const dx = Math.round((event.clientX - drag.startX) / drag.stepX);
    const dy = Math.round((event.clientY - drag.startY) / drag.stepY);
    const patch = drag.mode === 'move'
      ? { x: Math.min(12 - drag.w, Math.max(0, drag.x + dx)), y: Math.min(6 - drag.h, Math.max(0, drag.y + dy)) }
      : { w: Math.max(1, Math.min(12 - drag.x, drag.w + dx)), h: Math.max(1, Math.min(6 - drag.y, drag.h + dy)) };
    const candidate = { ...widget, ...patch };
    if (canPlace(candidate, widgets, widget.id) && Object.entries(patch).some(([key, value]) => widget[key as keyof GridWidget] !== value)) {
      drag.changed = true;
      setPresetIndex(-1);
      setWidgets(current => current.map(item => item.id === drag.id ? { ...item, ...patch } : item));
    }
  };
  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.changed) setHistory(current => [...current.slice(-49), drag.before]);
    dragRef.current = null;
  };
  const handleWidgetKeyDown = (event: KeyboardEvent<HTMLButtonElement>, widget: GridWidget) => {
    const directions = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    if (!directions.includes(event.key)) return;
    event.preventDefault();
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    const delta = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
    const field = event.shiftKey ? horizontal ? 'w' : 'h' : horizontal ? 'x' : 'y';
    setSelectedId(widget.id);
    patchWidget({ [field]: widget[field] + delta });
  };

  return <div className="grid-studio-app">
    <header className="grid-studio-header">
      <div><p className="grid-studio-eyebrow">LAYOUT WORKSPACE · 12 × 6 GRID</p><h2>Landscape Grid Studio</h2>
        <p>Arrange a custom iPhone dashboard, then export its layout as JSON.</p></div>
      <div className="grid-studio-actions">
        <Button variant="outline" onClick={undo} disabled={!history.length}>↶ Undo</Button>
        <Button variant="outline" data-action="reset" onClick={() => applyPreset(Math.max(presetIndex, 0))}>Reset</Button>
        <Button onClick={openExport}>↗ Export JSON</Button>
      </div>
    </header>

    <div className="grid-studio-layout">
      <aside className="console-panel grid-studio-side" aria-label="Layout and widget tools">
        <h3>Starting layouts</h3>
        <div className="grid-studio-presets" id="presets">{gridPresets.map((preset, index) => <Button key={preset.name} variant="outline"
          className={`grid-studio-preset${presetIndex === index ? ' is-active' : ''}`} data-preset={index}
          aria-pressed={presetIndex === index} onClick={() => applyPreset(index)}>
          <PresetPreview index={index} count={preset.tiles.length} />
          <span><strong>{preset.name}</strong><small>{preset.subtitle}</small></span>
        </Button>)}</div>
        <div className="grid-studio-divider" />
        <h3>Widgets</h3>
        <Button className="grid-studio-full" data-action="add" onClick={addWidget}>＋ Add widget</Button>
        <p className="hint">Drag a tile to move it. Use the lower-right handle to resize. Everything snaps to 0.5-unit increments.</p>
        <p className="hint">Select a tile and use the arrow keys to nudge it. Hold Shift to resize.</p>
      </aside>

      <section className="console-panel grid-studio-workspace" aria-labelledby="grid-preview-heading">
        <div className="grid-studio-workspace-head"><h3 id="grid-preview-heading">Live iPhone preview</h3>
          <span className="grid-studio-tag">{presetIndex >= 0 ? `Layout 0${presetIndex + 1}` : 'Custom layout'}</span></div>
        <div className="grid-studio-stage-wrap">
          <div className={`grid-studio-phone${darkPreview ? ' is-dark' : ''}`}>
            <div className="grid-studio-screen" />
            <div className="grid-studio-island" aria-hidden="true" />
            <div ref={stageRef} id="stage" className={`grid-studio-stage${showGrid ? ' is-gridded' : ''}`}
              onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp}>
              {widgets.map(widget => {
                const meta = widgetTypes[widget.type];
                const small = widget.w <= 2;
                const short = widget.h <= 2;
                const isSelected = selectedId === widget.id;
                return <button key={widget.id} type="button" className={`panel grid-studio-widget${small ? ' is-small' : ''}${short ? ' is-short' : ''}${isSelected ? ' is-selected' : ''}`}
                  data-widget-id={widget.id} style={{ gridColumn: `${widget.x + 1} / span ${widget.w}`, gridRow: `${widget.y + 1} / span ${widget.h}` }}
                  aria-pressed={isSelected}
                  aria-label={`${widget.label} widget, ${formatGridUnit(widget.w / 2)} by ${formatGridUnit(widget.h / 2)} units`}
                  onFocus={() => setSelectedId(widget.id)} onClick={() => setSelectedId(widget.id)} onKeyDown={event => handleWidgetKeyDown(event, widget)}
                  onPointerDown={event => handlePointerDown(event, widget)}>
                  {wireframe ? <span className="grid-studio-dimensions">{formatGridUnit(widget.w / 2)} × {formatGridUnit(widget.h / 2)}</span>
                    : <span className="grid-studio-widget-content"><span className="grid-studio-widget-icon" aria-hidden="true">{meta.icon}</span>
                      <strong>{meta.value}<small> {meta.unit}</small></strong><span>{widget.label}</span></span>}
                  {isSelected && <span className="grid-studio-resize" data-resize aria-hidden="true">↘</span>}
                </button>;
              })}
            </div>
          </div>
        </div>
        <div className="grid-studio-footer-controls">
          <div className="grid-studio-toggles">
            <label><input type="checkbox" checked={wireframe} onChange={event => setWireframe(event.currentTarget.checked)} /> Wireframe</label>
            <label><input type="checkbox" checked={showGrid} onChange={event => setShowGrid(event.currentTarget.checked)} /> Show grid</label>
            <label><input type="checkbox" checked={darkPreview} onChange={event => setDarkPreview(event.currentTarget.checked)} /> Dark mode</label>
          </div>
          <p className="grid-studio-selection" id="status">{selectedWidget ? `${widgets.length} widgets · Selected ${selectedWidget.label || 'widget'}` : `${widgets.length} widgets · Select a tile to edit`}</p>
        </div>
      </section>

      <aside className="console-panel grid-studio-inspector" aria-labelledby="grid-inspector-heading">
        <h3 id="grid-inspector-heading">Widget inspector</h3><WidgetInspector widget={selectedWidget} onPatch={patchWidget} onDuplicate={duplicateWidget} onRemove={removeWidget} />
      </aside>
    </div>

    {toast && <div className="grid-studio-toast" role="status">{toast}</div>}
    {exportOpen && <Dialog open={exportOpen} onOpenChange={setExportOpen} className="grid-studio-export" aria-labelledby="grid-export-heading">
        <div className="grid-studio-export-head"><h3 id="grid-export-heading">Export layout JSON</h3><Button variant="ghost" onClick={() => setExportOpen(false)}>× Close</Button></div>
        <p className="hint">Each cell represents 0.5 layout units. Column, row, width and height use integer grid cells for reliable placement.</p>
        <label className="visually-hidden" htmlFor="exporttext">Layout JSON</label>
        <textarea ref={exportRef} id="exporttext" spellCheck={false} value={exportText} onChange={event => setExportText(event.currentTarget.value)} />
        <div className="grid-studio-export-actions"><Button variant="outline" onClick={() => setExportOpen(false)}>Cancel</Button><Button onClick={copyExport}>Copy JSON</Button></div>
    </Dialog>}
  </div>;
}

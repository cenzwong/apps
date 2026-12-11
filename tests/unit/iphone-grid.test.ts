import { describe, expect, it } from 'vitest';
import {
  canPlace, createPresetWidgets, exportGridLayout, findSpace, gridPresets, overlaps
} from '../../src/features/iphone-grid-studio/domain/layout';

describe('iPhone Grid Studio layout', () => {
  it('creates all four valid, non-overlapping starting layouts', () => {
    for (let index = 0; index < gridPresets.length; index += 1) {
      let next = 0;
      const widgets = createPresetWidgets(index, () => `widget-${++next}`);
      expect(widgets).toHaveLength(gridPresets[index].tiles.length);
      for (const [widgetIndex, widget] of widgets.entries()) {
        expect(canPlace(widget, widgets, widget.id)).toBe(true);
        expect(widgets.slice(widgetIndex + 1).some(other => overlaps(widget, other))).toBe(false);
      }
    }
  });

  it('rejects overlap and placements beyond the 12 by 6 grid', () => {
    const [first, second] = createPresetWidgets(0, (() => { let id = 0; return () => `id-${++id}`; })());
    expect(canPlace({ x: 5, y: 0, w: 2, h: 6 }, [first, second], first.id)).toBe(false);
    expect(canPlace({ x: 11, y: 0, w: 2, h: 1 }, [first, second], first.id)).toBe(false);
    expect(canPlace({ x: 0, y: 6, w: 1, h: 1 }, [first, second], first.id)).toBe(false);
  });

  it('finds the first available area and reports a full grid', () => {
    const widgets = createPresetWidgets(0, (() => { let id = 0; return () => `id-${++id}`; })()).slice(0, 1);
    expect(findSpace(widgets, 2, 2)).toEqual({ x: 6, y: 0 });
    expect(findSpace([{ id: 'full', type: 'blank', label: 'Full', x: 0, y: 0, w: 12, h: 6 }], 1, 1)).toBeNull();
  });

  it('exports integer grid cells and half-unit logical sizes', () => {
    const [widget] = createPresetWidgets(0, () => 'tile-1');
    expect(exportGridLayout([widget])).toEqual({
      version: 1,
      orientation: 'landscape',
      grid: { columns: 12, rows: 6, unitSize: 0.5 },
      widgets: [{ id: 'tile-1', type: 'speed', label: 'Speedometer', column: 0, row: 0, width: 6, height: 6, logicalSize: { width: 3, height: 3 } }]
    });
  });
});

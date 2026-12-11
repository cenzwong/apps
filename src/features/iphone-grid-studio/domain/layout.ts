export type WidgetType = 'speed' | 'pace' | 'temp' | 'compass' | 'gforce' | 'trip' | 'clock' | 'battery' | 'blank';

export type GridWidget = {
  id: string;
  type: WidgetType;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type WidgetPatch = Partial<Pick<GridWidget, 'type' | 'label' | 'x' | 'y' | 'w' | 'h'>>;

export type GridPreset = {
  name: string;
  subtitle: string;
  tiles: Array<[WidgetType, number, number, number, number]>;
};

export const GRID_COLUMNS = 12;
export const GRID_ROWS = 6;

export const widgetTypes: Record<WidgetType, { label: string; value: string; unit: string; icon: string }> = {
  speed: { label: 'Speedometer', value: '68', unit: 'mph', icon: '◴' },
  pace: { label: 'Paceometer', value: '08:49', unit: 'min / 10 mi', icon: '◷' },
  temp: { label: 'Temperature', value: '18°', unit: 'C', icon: '☼' },
  compass: { label: 'Compass', value: 'NE', unit: '047°', icon: '↗' },
  gforce: { label: 'G-force', value: '0.12', unit: 'G', icon: '◎' },
  trip: { label: 'Trip distance', value: '27.4', unit: 'mi', icon: '⌁' },
  clock: { label: 'Time', value: '18:35', unit: '', icon: '◷' },
  battery: { label: 'Battery', value: '87', unit: '%', icon: '▰' },
  blank: { label: 'Empty', value: '—', unit: '', icon: '□' }
};

export const gridPresets: GridPreset[] = [
  { name: 'Two equal', subtitle: '3 × 3 / 3 × 3', tiles: [['speed', 0, 0, 6, 6], ['pace', 6, 0, 6, 6]] },
  { name: 'Three columns', subtitle: '1.5 / 3 / 1.5', tiles: [['compass', 0, 0, 3, 6], ['speed', 3, 0, 6, 6], ['temp', 9, 0, 3, 6]] },
  { name: 'Two + footer', subtitle: '2 × 2 upper tiles', tiles: [['speed', 1, 0, 4, 4], ['pace', 7, 0, 4, 4], ['compass', 1, 4, 4, 2], ['trip', 7, 4, 4, 2]] },
  { name: 'Three + footer', subtitle: 'Variable size tiles', tiles: [['compass', 1, 0, 2, 4], ['speed', 4, 0, 4, 4], ['temp', 9, 0, 2, 4], ['gforce', 1, 4, 4, 2], ['trip', 7, 4, 4, 2]] }
];

export type GridSnapshot = {
  widgets: GridWidget[];
  selectedId: string | null;
  presetIndex: number;
};

export function createPresetWidgets(index: number, nextId: () => string): GridWidget[] {
  const preset = gridPresets[index] ?? gridPresets[0];
  return preset.tiles.map(([type, x, y, w, h]) => ({
    id: nextId(), type, label: widgetTypes[type].label, x, y, w, h
  }));
}

export function overlaps(a: Pick<GridWidget, 'x' | 'y' | 'w' | 'h'>, b: Pick<GridWidget, 'x' | 'y' | 'w' | 'h'>): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function canPlace(candidate: Pick<GridWidget, 'x' | 'y' | 'w' | 'h'>, widgets: GridWidget[], exceptId?: string): boolean {
  return candidate.w >= 1 && candidate.h >= 1 && candidate.x >= 0 && candidate.y >= 0
    && candidate.x + candidate.w <= GRID_COLUMNS && candidate.y + candidate.h <= GRID_ROWS
    && !widgets.some(widget => widget.id !== exceptId && overlaps(candidate, widget));
}

export function findSpace(widgets: GridWidget[], w: number, h: number): { x: number; y: number } | null {
  for (let y = 0; y <= GRID_ROWS - h; y += 1) {
    for (let x = 0; x <= GRID_COLUMNS - w; x += 1) {
      if (canPlace({ x, y, w, h }, widgets)) return { x, y };
    }
  }
  return null;
}

export function exportGridLayout(widgets: GridWidget[]) {
  return {
    version: 1,
    orientation: 'landscape',
    grid: { columns: GRID_COLUMNS, rows: GRID_ROWS, unitSize: 0.5 },
    widgets: widgets.map(({ id, type, label, x, y, w, h }) => ({
      id, type, label, column: x, row: y, width: w, height: h,
      logicalSize: { width: w / 2, height: h / 2 }
    }))
  };
}

export function formatGridUnit(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

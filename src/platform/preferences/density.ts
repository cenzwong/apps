export type Density = 'compact' | 'comfortable';
export const DENSITY_KEY = 'cenz-apps:density';

export function parseDensity(value: string | null): Density | null {
  return value === 'compact' || value === 'comfortable' ? value : null;
}

export function defaultDensity(narrowViewport: boolean): Density {
  return narrowViewport ? 'comfortable' : 'compact';
}

export function readDensity(storage: Pick<Storage, 'getItem'> | null, narrowViewport: boolean): Density {
  try { return parseDensity(storage?.getItem(DENSITY_KEY) ?? null) ?? defaultDensity(narrowViewport); }
  catch { return defaultDensity(narrowViewport); }
}

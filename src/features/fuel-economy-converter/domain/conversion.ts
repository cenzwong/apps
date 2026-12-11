export type Unit = 'l100' | 'kml' | 'mpguk' | 'mpgus';
const factors: Record<Unit, number> = { l100: 1, kml: 100, mpguk: 282.481, mpgus: 235.215 };

export function parseInput(value: string | null): number {
  const clean = (value ?? '').trim().replace(/,/g, '');
  return clean ? Number(clean) : NaN;
}

export function convert(value: number, unit: Unit): { l100: number; kml: number; mpguk: number; mpgus: number } | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  const l100 = unit === 'l100' ? value : factors[unit] / value;
  return { l100, kml: 100 / l100, mpguk: factors.mpguk / l100, mpgus: factors.mpgus / l100 };
}

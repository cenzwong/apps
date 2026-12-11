export const EARTH_RADIUS_METERS = 6_371_000;
export const MS_TO_KMH = 3.6;
export const MS_TO_MPH = 2.23694;
export const GRAVITY_MS2 = 9.80665;
export const SETTINGS_KEY = 'gps_speedometer_settings_v1';

export type SpeedUnit = 'kmh' | 'mph';
export type SmoothingLevel = 'low' | 'medium' | 'high';
export type GpsSettings = { unit: SpeedUnit; maxGaugeSpeed: 120 | 160 | 200 | 240; smoothingLevel: SmoothingLevel; keepScreenAwake: boolean; motionEnabled: boolean };
export const DEFAULT_SETTINGS: GpsSettings = { unit: 'kmh', maxGaugeSpeed: 200, smoothingLevel: 'medium', keepScreenAwake: true, motionEnabled: true };
export const smoothingWindow = (level: SmoothingLevel) => level === 'low' ? 3 : level === 'high' ? 8 : 5;

export function readSettings(): GpsSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const saved = JSON.parse(raw) as Partial<GpsSettings>;
    return { ...DEFAULT_SETTINGS, ...saved, unit: saved.unit === 'mph' ? 'mph' : 'kmh', maxGaugeSpeed: [120, 160, 200, 240].includes(saved.maxGaugeSpeed ?? 200) ? saved.maxGaugeSpeed as GpsSettings['maxGaugeSpeed'] : 200, smoothingLevel: ['low', 'medium', 'high'].includes(saved.smoothingLevel ?? '') ? saved.smoothingLevel as SmoothingLevel : 'medium' };
  } catch { return DEFAULT_SETTINGS; }
}

export function haversineDistance(lat1: number | null, lon1: number | null, lat2: number | null, lon2: number | null) {
  if (lat1 === null || lon1 === null || lat2 === null || lon2 === null || !Number.isFinite(lat1) || !Number.isFinite(lon1) || !Number.isFinite(lat2) || !Number.isFinite(lon2)) return 0;
  const toRadians = (angle: number) => angle * Math.PI / 180;
  const dLat = toRadians(lat2 - lat1); const dLon = toRadians(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return EARTH_RADIUS_METERS * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function convertSpeed(speedMs: number, unit: SpeedUnit) { return Math.max(0, speedMs) * (unit === 'mph' ? MS_TO_MPH : MS_TO_KMH); }
export function formatDistance(distanceMeters: number, unit: SpeedUnit) { return unit === 'mph' ? `${(Math.max(0, distanceMeters) / 1609.344).toFixed(2)} mi` : `${(Math.max(0, distanceMeters) / 1000).toFixed(2)} km`; }
export function formatDuration(seconds: number) { const total = Math.max(0, Math.floor(seconds)); const pad = (value: number) => String(value).padStart(2, '0'); return `${pad(Math.floor(total / 3600))}:${pad(Math.floor(total % 3600 / 60))}:${pad(total % 60)}`; }
export function degreesToCardinal(degrees: number | null) { if (degrees === null || !Number.isFinite(degrees)) return '—'; return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round((((degrees % 360) + 360) % 360) / 45) % 8]; }
export function getGpsAccuracyStatus(accuracy: number | null) { if (accuracy === null || !Number.isFinite(accuracy)) return 'Unknown'; if (accuracy <= 5) return 'Excellent'; if (accuracy <= 10) return 'Good'; if (accuracy <= 25) return 'Fair'; return 'Poor'; }
export function smoothSpeed(samples: number[], size: number) { const next = [...samples].slice(-(size - 1)); return next; }

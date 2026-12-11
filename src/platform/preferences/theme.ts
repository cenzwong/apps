export type Theme = 'dark' | 'light' | 'system';
export const THEME_KEY = 'cenz-apps:theme';

export function parseTheme(value: string | null): Theme {
  return value === 'light' || value === 'system' || value === 'dark' ? value : 'dark';
}

export function readTheme(storage: Pick<Storage, 'getItem'> | null): Theme {
  try { return parseTheme(storage?.getItem(THEME_KEY) ?? null); } catch { return 'dark'; }
}

export function resolvedTheme(theme: Theme, systemDark: boolean): 'dark' | 'light' {
  return theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;
}

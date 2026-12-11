import { describe, expect, it } from 'vitest';
import { defaultDensity, DENSITY_KEY, parseDensity, readDensity } from '../../src/platform/preferences/density';
import { parseTheme, readTheme, resolvedTheme, THEME_KEY } from '../../src/platform/preferences/theme';

describe('shared appearance preferences', () => {
  it('keeps dark as the first-visit theme and resolves system preference', () => {
    expect(parseTheme(null)).toBe('dark');
    expect(parseTheme('light')).toBe('light');
    expect(resolvedTheme('system', true)).toBe('dark');
    expect(resolvedTheme('system', false)).toBe('light');
    expect(readTheme({ getItem: key => key === THEME_KEY ? 'light' : null })).toBe('light');
  });

  it('defaults density for the viewport and respects saved values', () => {
    expect(defaultDensity(false)).toBe('compact');
    expect(defaultDensity(true)).toBe('comfortable');
    expect(parseDensity('roomy')).toBeNull();
    expect(readDensity({ getItem: key => key === DENSITY_KEY ? 'comfortable' : null }, false)).toBe('comfortable');
    expect(readDensity({ getItem: () => { throw new Error('storage blocked'); } }, true)).toBe('comfortable');
  });
});

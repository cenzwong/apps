import { describe, expect, it } from 'vitest';
import { parseTheme, readTheme, resolvedTheme } from '../../src/platform/preferences/theme';

describe('theme preferences', () => {
  it('preserves existing choices and defaults invalid or missing values to dark', () => {
    expect(['dark', 'light', 'system'].map(parseTheme)).toEqual(['dark', 'light', 'system']);
    expect(parseTheme(null)).toBe('dark');
    expect(parseTheme('broken')).toBe('dark');
    expect(readTheme({ getItem() { throw new Error('blocked'); } })).toBe('dark');
  });
  it('resolves system preference without changing explicit choices', () => {
    expect(resolvedTheme('system', false)).toBe('light');
    expect(resolvedTheme('system', true)).toBe('dark');
    expect(resolvedTheme('light', true)).toBe('light');
  });
});

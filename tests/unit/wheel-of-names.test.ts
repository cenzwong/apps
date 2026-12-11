import { describe, expect, it } from 'vitest';
import {
  buildWheelUrl,
  chooseWinnerIndex,
  DEFAULT_NAMES,
  getTargetAngle,
  getWinnerIndex,
  parseWheelUrl,
  removeFirstName,
  shuffleNames
} from '../../src/features/wheel-of-names/domain/wheel';

describe('Wheel of Names URL behavior', () => {
  it('uses the original default list and duration', () => {
    expect(parseWheelUrl('')).toEqual({ names: DEFAULT_NAMES, duration: 3, removeOnWin: false });
  });

  it('parses comma, pipe and newline separated names and clamps duration to 30 seconds', () => {
    expect(parseWheelUrl('?names=Alpha%7CBeta%0AGamma&time=45&remove=true')).toEqual({
      names: ['Alpha', 'Beta', 'Gamma'], duration: 30, removeOnWin: true
    });
  });

  it('falls back to the sample list for an empty list and the default duration for invalid time', () => {
    expect(parseWheelUrl('?names=&time=-1&remove=0')).toEqual({ names: DEFAULT_NAMES, duration: 3, removeOnWin: false });
  });

  it('updates share state while retaining unrelated query data and the fragment', () => {
    const result = new URL(buildWheelUrl('https://example.test/apps/wheel/?campaign=x#list', {
      names: ['Alpha', 'Beta'], duration: 0, removeOnWin: true
    }));
    expect(result.searchParams.get('campaign')).toBe('x');
    expect(result.searchParams.get('names')).toBe('Alpha,Beta');
    expect(result.searchParams.get('time')).toBe('0');
    expect(result.searchParams.get('remove')).toBe('1');
    expect(result.hash).toBe('#list');
  });
});

describe('Wheel of Names selection', () => {
  it('maps each segment center back to that segment beneath the pointer', () => {
    for (const count of [1, 2, 3, 8, 24]) {
      for (let index = 0; index < count; index += 1) {
        expect(getWinnerIndex(getTargetAngle(index, count), count)).toBe(index);
      }
    }
    expect(getWinnerIndex(0, 0)).toBe(-1);
  });

  it('chooses uniformly indexed entries with the original random-index rule', () => {
    expect(chooseWinnerIndex(4, () => 0)).toBe(0);
    expect(chooseWinnerIndex(4, () => 0.74)).toBe(2);
    expect(chooseWinnerIndex(4, () => 0.999999)).toBe(3);
    expect(chooseWinnerIndex(0, () => 0.5)).toBe(-1);
  });

  it('shuffles a copy and removes only the first matching name', () => {
    const names = ['A', 'B', 'C'];
    expect(shuffleNames(names, () => 0)).toEqual(['B', 'C', 'A']);
    expect(names).toEqual(['A', 'B', 'C']);
    expect(removeFirstName(['Sam', 'Lee', 'Sam'], 'Sam')).toEqual(['Lee', 'Sam']);
    expect(removeFirstName(names, 'missing')).toBe(names);
  });
});

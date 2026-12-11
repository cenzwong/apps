import { describe, expect, it } from 'vitest';
import { convertSpeed, degreesToCardinal, formatDistance, formatDuration, getGpsAccuracyStatus, haversineDistance, smoothingWindow, smoothSpeed } from '../../src/features/gps-speedometer/domain/telemetry';

describe('GPS Speedometer telemetry helpers', () => {
  it('matches legacy distance, speed and duration units', () => {
    expect(haversineDistance(0, 0, 0, 1)).toBeCloseTo(111_194.9, 0);
    expect(haversineDistance(null, null, 0, 1)).toBe(0);
    expect(convertSpeed(10, 'kmh')).toBe(36);
    expect(convertSpeed(10, 'mph')).toBeCloseTo(22.3694);
    expect(formatDistance(1609.344, 'mph')).toBe('1.00 mi');
    expect(formatDuration(3661)).toBe('01:01:01');
  });

  it('maps headings, accuracy and smoothing settings', () => {
    expect(degreesToCardinal(360)).toBe('N');
    expect(degreesToCardinal(90)).toBe('E');
    expect(getGpsAccuracyStatus(4)).toBe('Excellent');
    expect(getGpsAccuracyStatus(20)).toBe('Fair');
    expect(getGpsAccuracyStatus(60)).toBe('Poor');
    expect(smoothingWindow('low')).toBe(3);
    expect(smoothingWindow('medium')).toBe(5);
    expect(smoothingWindow('high')).toBe(8);
    expect(smoothSpeed([1, 2, 3, 4, 5], 3)).toEqual([4, 5]);
  });
});

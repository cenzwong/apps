import { describe, expect, it } from 'vitest';
import { convertToAppleMap } from '../../src/features/google-to-apple-maps/domain/converter';

describe('map link conversion', () => {
  it('preserves the original extraction order and encoding', () => {
    expect(convertToAppleMap('https://www.google.com/maps/place/Central+London/data=!3d51.501!4d-0.141?q=other')).toBe('https://maps.apple.com/?ll=51.501,-0.141&q=Central%20London');
    expect(convertToAppleMap('https://www.google.com/maps/@51.5,-0.1,12z?q=other')).toBe('https://maps.apple.com/?ll=51.5,-0.1');
    expect(convertToAppleMap('https://www.google.com/maps?q=Central+London')).toBe('https://maps.apple.com/?q=Central%20London');
    expect(convertToAppleMap('https://www.google.com/maps/place/Tokyo%20Station')).toBe('https://maps.apple.com/?q=Tokyo%20Station');
  });
  it('reports invalid or unrecognised inputs', () => {
    expect(() => convertToAppleMap('not a URL')).toThrow();
    expect(() => convertToAppleMap('https://www.google.com/maps')).toThrow('No recognizable location info');
  });
});

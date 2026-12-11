import { describe, expect, it } from 'vitest';
import { makeQR, MAX_BYTES } from '../../src/features/qr-code-generator/domain/qr';

describe('QR encoding', () => {
  it('encodes UTF-8 and rejects empty or oversized data', () => {
    expect(makeQR('')).toBeNull();
    expect(makeQR('a'.repeat(MAX_BYTES + 1))).toBeNull();
    const result = makeQR('Hello 世界');
    expect(result?.bytes).toBe(12);
    expect(result?.matrix.length).toBeGreaterThan(0);
    expect(result?.matrix.every(row => row.length === result.matrix.length)).toBe(true);
  });
});

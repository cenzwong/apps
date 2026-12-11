import { describe, expect, it } from 'vitest';
import { calculateSpark } from '../../src/features/spark-sizing-calculator/domain/calculator';
import { calculateTax } from '../../src/features/uk-tax-salary-visualiser/domain/calculator';

describe('source-derived representative calculations', () => {
  it('retains the Spark defaults and YARN reservation', () => {
    const input = { nodes: 20, coresPerNode: 16, ramPerNode: 64, datasetGb: 2048, coresPerExecutor: 5, osCores: 1, osRam: 1, overheadPercent: 10, yarn: true };
    const result = calculateSpark(input);
    expect(result).toMatchObject({ availableCores: 15, availableRam: 63, executorsPerNode: 3, rawExecutors: 60, executors: 59, usableRam: 18, overhead: 3, partitions: 16384, slots: 295, waves: 56 });
    expect(calculateSpark({ ...input, yarn: false }).executors).toBe(60);
    expect(calculateSpark({ ...input, coresPerNode: 2, coresPerExecutor: 5 }).executors).toBe(0);
  });
  it('retains salary results and personal allowance taper', () => {
    expect(calculateTax(50000, 'UK').takeHome).toBeCloseTo(39519.6, 2);
    expect(calculateTax(50000, 'SCOTLAND').takeHome).toBeCloseTo(37991.8, 2);
    expect(calculateTax(100000, 'UK').actualPA).toBe(12570);
    expect(calculateTax(125140, 'UK').actualPA).toBe(0);
    expect(calculateTax(0, 'UK').effectiveRate).toBe(0);
  });
});

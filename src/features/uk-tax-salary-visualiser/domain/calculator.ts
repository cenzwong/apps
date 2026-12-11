/** The 2026/27 assumptions below are transcribed from the existing app, not updated tax advice. */
export type Region = 'UK' | 'SCOTLAND';
const bands: Record<Region, { threshold: number; rate: number; label: string }[]> = {
  UK: [
    { threshold: 37700, rate: 0.2, label: 'Basic Rate' },
    { threshold: 74870, rate: 0.4, label: 'Higher Rate' },
    { threshold: Infinity, rate: 0.45, label: 'Additional Rate' }
  ],
  SCOTLAND: [
    { threshold: 2827, rate: 0.19, label: 'Starter Rate' },
    { threshold: 12094, rate: 0.2, label: 'Basic Rate' },
    { threshold: 16171, rate: 0.21, label: 'Intermediate Rate' },
    { threshold: 31338, rate: 0.42, label: 'Higher Rate' },
    { threshold: 50140, rate: 0.45, label: 'Advanced Rate' },
    { threshold: Infinity, rate: 0.48, label: 'Top Rate' }
  ]
};

export function calculateTax(salary: number, region: Region) {
  const paReduction = Math.min(12570, Math.floor(Math.max(0, salary - 100000) / 2));
  const actualPA = 12570 - paReduction;
  let remaining = Math.max(0, salary - actualPA);
  let totalTax = 0;
  const taxBreakdown: { label: string; rate: number; amount: number }[] = [];
  for (const band of bands[region]) {
    const taxable = Math.min(remaining, band.threshold);
    if (taxable > 0) {
      const amount = taxable * band.rate;
      totalTax += amount;
      taxBreakdown.push({ label: band.label, rate: band.rate * 100, amount });
      remaining -= taxable;
    }
    if (remaining <= 0) break;
  }
  const mainNI = Math.min(Math.max(salary - 12570, 0), 50270 - 12570);
  const upperNI = Math.max(salary - 50270, 0);
  const totalNI = mainNI * 0.08 + upperNI * 0.02;
  const takeHome = salary - totalTax - totalNI;
  return { salary, totalTax, totalNI, takeHome, effectiveRate: salary > 0 ? (totalTax + totalNI) / salary * 100 : 0, actualPA, paReduction, taxBreakdown };
}

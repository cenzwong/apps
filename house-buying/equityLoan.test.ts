import { describe, expect, it } from "vitest";
import { compareEquityLoan, defaultEquityLoan } from "./equityLoan";
const a = {
	...defaultEquityLoan,
	enabled: true,
	fractionPct: 20,
	redemptionPct: 20,
	horizon: 12,
};
describe("generic equity-loan comparison", () => {
	it("has no assumed gain at zero growth and zero financing cost", () => {
		const r = compareEquityLoan(50000000, 5000000, 45000000, 0, 360, false, a);
		expect(r?.advance).toBe(10000000);
		expect(r?.redemption).toBe(10000000);
		expect(r?.costDifference).toBeCloseTo(0);
		expect(r?.breakEvenGrowth).toBeCloseTo(0);
	});
	it("adds redemption appreciation and user-defined charges", () => {
		const r = compareEquityLoan(50000000, 5000000, 45000000, 0, 360, false, {
			...a,
			growthPct: 10,
			segments: [
				{ id: "one", startMonth: 1, annualRate: 12, monthlyFee: 1000 },
			],
		});
		expect(r?.redemption).toBeCloseTo(11000000);
		expect(r?.equityCharges).toBe(1212000);
		expect(r?.costDifference).toBeCloseTo(-2212000);
	});
	it("rejects an equity advance larger than purchase borrowing", () =>
		expect(
			compareEquityLoan(50000000, 45000000, 5000000, 4, 360, false, a),
		).toBeNull());
});

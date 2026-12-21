import { describe, expect, it } from "vitest";
import { compareEquityLoan, defaultEquityLoan, validEquityLoan } from "./equityLoan";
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

	it("has a four-to-five percent annual five-year break-even for the example", () => {
		const r = compareEquityLoan(41000000, 6000000, 35000000, 5, 360, false, {
			...a,
			horizon: 60,
			interestFreeMonths: 60,
			growthPct: 3,
		});
		expect(r).not.toBeNull();
		expect(r!.advance).toBe(8200000);
		expect(r!.equityCharges).toBe(0);
		expect(r!.breakEvenGrowth).toBeGreaterThan(4);
		expect(r!.breakEvenGrowth).toBeLessThan(5);
		expect(r!.costDifference).toBeGreaterThan(0);
	});
	it("overpayments pay down principal without being counted as interest savings", () => {
		const normal = compareEquityLoan(41000000, 6000000, 35000000, 5, 360, false, {
			...a, horizon: 60, growthPct: 0,
		});
		const withExtra = compareEquityLoan(41000000, 6000000, 35000000, 5, 360, false, {
			...a, horizon: 60, growthPct: 0,
			monthlyOverpayment: 20000, lumpOverpayment: 100000, lumpMonth: 24,
		});
		expect(withExtra!.baseInterest).toBeLessThan(normal!.baseInterest);
		expect(withExtra!.equityMortgageInterest).toBeLessThan(normal!.equityMortgageInterest);
		expect(withExtra!.baseBalance).toBeLessThan(normal!.baseBalance);
		expect(withExtra!.baseExtraPayments).toBeGreaterThan(0);
		expect(withExtra!.costDifference).toBeCloseTo(
			withExtra!.baseInterest - withExtra!.equityMortgageInterest - withExtra!.equityCharges
			- (withExtra!.redemption - withExtra!.advance), 4,
		);
	});
	it("caps voluntary extras when a mortgage is fully repaid", () => {
		const r = compareEquityLoan(30000000, 10000000, 20000000, 0, 360, false, {
			...a, horizon: 12, monthlyOverpayment: 30000000, lumpMonth: 2,
		});
		expect(r!.baseBalance).toBe(0);
		expect(r!.equityBalance).toBe(0);
		expect(r!.baseExtraPayments).toBeLessThanOrEqual(20000000);
		expect(r!.equityExtraPayments).toBeLessThanOrEqual(14000000);
	});
	it("applies sixth and seventh year equity-loan rates correctly", () => {
		const scheme = {
			...a, horizon: 84, interestFreeMonths: 60, growthPct: 0,
			segments: [
				{ id: "1", startMonth: 1, annualRate: 0, monthlyFee: 0 },
				{ id: "2", startMonth: 61, annualRate: 1.5, monthlyFee: 0 },
				{ id: "3", startMonth: 73, annualRate: 3, monthlyFee: 0 },
			],
		};
		const r = compareEquityLoan(41000000, 6000000, 35000000, 5, 360, false, scheme);
		expect(r!.equityCharges).toBeCloseTo(369000);
	});
	it("accepts existing persisted assumptions but validates optional controls", () => {
		expect(validEquityLoan(a)).toBe(true);
		expect(validEquityLoan({ ...a, comparisonRatePct: 4.25, monthlyOverpayment: 20000 })).toBe(true);
		expect(validEquityLoan({ ...a, comparisonRatePct: -1 })).toBe(false);
		expect(validEquityLoan({ ...a, monthlyOverpayment: -1 })).toBe(false);
	});
	it("rejects an equity advance larger than purchase borrowing", () =>
		expect(
			compareEquityLoan(50000000, 45000000, 5000000, 4, 360, false, a),
		).toBeNull());
});

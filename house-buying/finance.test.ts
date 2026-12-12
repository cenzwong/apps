import { describe, it, expect } from "vitest";
import { compareProduct, fundingSummary } from "./finance";
describe("scenario finance", () => {
	it("compares same horizon without treating principal as a cost", () => {
		const p = compareProduct(40000000, 360, 12, {
			rate: 0,
			initialMonths: 12,
			followOnRate: 0,
			fee: 10000,
			feeFinanced: false,
			cashback: 0,
			cashbackMonth: 0,
		});
		expect(p.interest).toBe(0);
		expect(p.financingCost).toBe(10000);
		expect(p.balance).toBeCloseTo(38666666.67, 1);
	});
	it("includes a financed fee in the outstanding debt but counts it once as a cost", () => {
		const p = compareProduct(120000, 12, 1, {
			rate: 0,
			initialMonths: 12,
			followOnRate: 0,
			fee: 12000,
			feeFinanced: true,
			cashback: 0,
			cashbackMonth: 0,
		});
		expect(p.initialPayment).toBe(11000);
		expect(p.financingCost).toBe(12000);
	});
	it("retains principal for interest-only products", () => {
		const p = compareProduct(
			40000000,
			360,
			12,
			{
				rate: 4,
				initialMonths: 12,
				followOnRate: 4,
				fee: 0,
				feeFinanced: false,
				cashback: 0,
				cashbackMonth: 0,
			},
			true,
		);
		expect(p.initialPayment / 100).toBeCloseTo(1333.33, 2);
		expect(p.balance).toBe(40000000);
		expect(p.principalRepaid).toBe(0);
	});
	it("does not invent funding when assumptions are missing", () => {
		expect(fundingSummary(5000000, 5000000, null, 0, 0, 0)).toBeNull();
		expect(
			fundingSummary(5000000, 4500000, 1000000, 200000, 300000, 500000)?.gap,
		).toBe(-500000);
	});
});

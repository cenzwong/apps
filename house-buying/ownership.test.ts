import { describe, expect, it } from "vitest";
import { defaultOwnership, ownershipCost } from "./ownership";
import { defaultEquity } from "./equity";
import { makeBudget } from "./budget";
const budget = {
	...makeBudget(),
	council: 0,
	estate: 0,
	insurance: 0,
	utilities: 0,
	broadband: 0,
	maintenance: 0,
	otherHousing: 0,
};
describe("ownership cost", () => {
	it("separates mortgage principal from economic cost", () => {
		const result = ownershipCost({
			price: 1200000,
			deposit: 0,
			loan: 1200000,
			rate: 0,
			term: 12,
			interestOnly: false,
			financedProductFee: 0,
			totalCash: 0,
			hasOtherFinancedCosts: false,
			budget,
			equity: { ...defaultEquity, years: 1 },
			assumptions: { ...defaultOwnership, costsComplete: true },
		});
		expect(result?.nominalCash).toBe(1200000);
		expect(result?.nominalEconomic).toBe(0);
	});
	it("does not fabricate totals from missing costs", () => {
		expect(
			ownershipCost({
				price: 1000000,
				deposit: 100000,
				loan: 900000,
				rate: 4,
				term: 360,
				interestOnly: false,
				financedProductFee: 0,
				totalCash: null,
				hasOtherFinancedCosts: false,
				budget,
				equity: defaultEquity,
				assumptions: { ...defaultOwnership, costsComplete: true },
			}),
		).toBeNull();
	});
	it("counts financed product fee once in economic cost", () => {
		const result = ownershipCost({
			price: 1200000,
			deposit: 0,
			loan: 1320000,
			rate: 0,
			term: 12,
			interestOnly: false,
			financedProductFee: 120000,
			totalCash: 0,
			hasOtherFinancedCosts: false,
			budget,
			equity: { ...defaultEquity, years: 1 },
			assumptions: { ...defaultOwnership, costsComplete: true },
		});
		expect(result?.nominalCash).toBe(1320000);
		expect(result?.nominalEconomic).toBe(120000);
	});
});

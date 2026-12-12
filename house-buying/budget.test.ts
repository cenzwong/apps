import { describe, expect, it } from "vitest";
import { householdBudget, makeBudget } from "./budget";
describe("household budget", () => {
	it("keeps unknown amounts unknown", () => {
		const x = householdBudget(makeBudget(), 40000000, 4, 360, false);
		expect(x.surplus).toBeNull();
		expect(x.housingRatio).toBeNull();
	});
	it("calculates household surplus and stress without implying approval", () => {
		const b = {
			...makeBudget(),
			buyer1: 500000,
			buyer2: 200000,
			secondBuyer: true,
			nonHousing: 100000,
			council: 20000,
			estate: 0,
			insurance: 5000,
			utilities: 25000,
			broadband: 5000,
			commute: 10000,
			maintenance: 10000,
			otherHousing: 0,
			emergencyCash: 1000000,
		};
		const x = householdBudget(b, 0, 4, 360, false);
		expect(x.surplus).toBe(525000);
		expect(x.stressedSurplus).toBe(455000);
		expect(x.months).toBeCloseTo(1000000 / 175000);
	});
});

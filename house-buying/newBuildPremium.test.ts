import { describe, expect, it } from "vitest";
import {
	newBuildPremium,
	newBuildPremiumDefaults,
	validNewBuildPremium,
} from "./newBuildPremium";
describe("new build premium comparison", () => {
	it("matches the example and calculates percentages against the resale baseline", () => {
		const r = newBuildPremium(42500000, {
			resalePrice: 37500000,
			contributionPct: 5,
			equipmentValue: 500000,
		})!;
		expect(r.contribution).toBe(2125000);
		expect(r.comparison).toBe(39875000);
		expect(r.premium).toBe(2375000);
		expect(r.premiumPct).toBeCloseTo(6.333333);
	});
	it("supports a discount and zero incentives without inventing a baseline", () => {
		expect(newBuildPremium(10000000, newBuildPremiumDefaults)).toBeNull();
		expect(
			newBuildPremium(10000000, {
				resalePrice: 12500000,
				contributionPct: 0,
				equipmentValue: 0,
			})?.premiumPct,
		).toBe(-20);
		expect(
			newBuildPremium(10000000, {
				resalePrice: 0,
				contributionPct: 0,
				equipmentValue: 0,
			}),
		).toBeNull();
	});
	it("rejects invalid assumptions", () => {
		expect(
			validNewBuildPremium({
				...newBuildPremiumDefaults,
				contributionPct: 101,
			}),
		).toBe(false);
		expect(
			validNewBuildPremium({
				...newBuildPremiumDefaults,
				equipmentValue: Infinity,
			}),
		).toBe(false);
	});
});

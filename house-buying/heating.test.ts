import { describe, expect, it } from "vitest";
import { heatingCosts, heatingDefaults, validHeating } from "./heating";
describe("heating running costs", () => {
	it("matches the example and uses unrounded annual costs for the ten-year difference", () => {
		const r = heatingCosts(heatingDefaults)!;
		expect(r.gas).toBeCloseTo(830.637, 2);
		expect(r.heatPump).toBeCloseTo(676.345, 2);
		expect(r.tenYears).toBeCloseTo((r.gas - r.heatPump) * 10);
	});
	it("excludes standing charge when gas remains in use and handles the opposite winner", () => {
		const r = heatingCosts({
			...heatingDefaults,
			includeStanding: false,
			gasPrice: 1,
		})!;
		expect(r.gas).toBeCloseTo((6000 / 0.91) * 0.01);
		expect(r.difference).toBeLessThan(0);
	});
	it("accepts zero demand and rejects invalid efficiencies and inputs", () => {
		expect(
			heatingCosts({ ...heatingDefaults, demand: 0, includeStanding: false })
				?.difference,
		).toBe(0);
		expect(heatingCosts({ ...heatingDefaults, heatPumpSpf: 0 })).toBeNull();
		expect(validHeating({ ...heatingDefaults, boilerEfficiency: 101 })).toBe(
			false,
		);
		expect(validHeating({ ...heatingDefaults, gasPrice: Infinity })).toBe(
			false,
		);
	});
});

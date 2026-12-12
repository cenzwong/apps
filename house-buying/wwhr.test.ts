import { describe, expect, it } from "vitest";
import { calculateWwhr, validWwhr, wwhrDefaults, wwhrPresets } from "./wwhr";
describe("wastewater heat recovery", () => {
	it("reproduces the example using unrounded values for cumulative savings", () => {
		const x = calculateWwhr(wwhrDefaults)!;
		expect(x.heatKwh).toBeCloseTo(1283.4276, 1);
		expect(x.annualPounds).toBeCloseTo(99.83, 1);
		expect(x.twentyYears).toBeCloseTo(x.annualPounds * 20);
	});
	it("uses the selected system efficiency and energy tariff", () => {
		const hp = calculateWwhr({
			...wwhrDefaults,
			system: "heat-pump",
			...wwhrPresets["heat-pump"],
		})!;
		expect(hp.annualPounds).toBeCloseTo((hp.heatKwh / 2.5) * 0.25);
		const electric = calculateWwhr({
			...wwhrDefaults,
			system: "electric",
			...wwhrPresets.electric,
		})!;
		expect(electric.annualPounds).toBeCloseTo(electric.heatKwh * 0.25);
	});
	it("handles zero use and rejects invalid or impossible assumptions", () => {
		expect(calculateWwhr({ ...wwhrDefaults, minutes: 0 })?.heatKwh).toBe(0);
		expect(calculateWwhr({ ...wwhrDefaults, efficiency: 0 })).toBeNull();
		expect(calculateWwhr({ ...wwhrDefaults, cold: 30, shower: 25 })).toBeNull();
		expect(validWwhr({ ...wwhrDefaults, recovery: Infinity })).toBe(false);
	});
});

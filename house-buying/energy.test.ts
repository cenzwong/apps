import { describe, expect, it } from "vitest";
import { energyScenario, type EnergyOption } from "./energy";
const option: EnergyOption = {
	id: "pv",
	name: "PV",
	initialCost: 1000000,
	annualSaving: 300000,
	annualService: 50000,
	replacementCost: 200000,
	replacementInterval: 3,
	notes: "",
};
describe("energy sensitivity", () => {
	it("includes servicing and replacement, and does not promise savings", () => {
		const x = energyScenario(option, 5, 0, 0);
		expect(x?.nominal).toBe(50000);
		expect(x?.payback).toBe(5);
	});
	it("does not invent unknown costs", () =>
		expect(
			energyScenario({ ...option, annualSaving: null }, 5, 0, 0),
		).toBeNull());
	it("shows lower savings scenarios can remain negative", () =>
		expect(energyScenario(option, 5, 0, 0, 0.5)?.nominal).toBeLessThan(0));
});

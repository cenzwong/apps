import { describe, it, expect } from "vitest";
import { taxEstimate } from "./policy";
describe("policy selection", () => {
	it("refuses to assert tax where dates or surcharge eligibility are unknown", () => {
		expect(taxEstimate(44999500, "yes", "", "none", false).value).toBeNull();
		expect(
			taxEstimate(44999500, "yes", "2026-12-11", "unknown", false).value,
		).toBeNull();
		expect(
			taxEstimate(44999500, "yes", "2024-12-11", "none", false).value,
		).toBeNull();
	});
	it("requires a confirmed main residence for first-time relief", () => {
		expect(
			taxEstimate(44999500, "yes", "2026-12-11", "none", false).value,
		).toBeNull();
		expect(
			taxEstimate(44999500, "yes", "2026-12-11", "none", false, undefined, "no")
				.value,
		).toBe(1249975);
	});
	it("calculates only the supported simple case", () => {
		expect(
			taxEstimate(
				44999500,
				"yes",
				"2026-12-11",
				"none",
				false,
				undefined,
				"yes",
			).value,
		).toBe(749975);
		expect(
			taxEstimate(44999500, "yes", "2026-12-11", "none", true).value,
		).toBeNull();
		expect(
			taxEstimate(
				44999500,
				"yes",
				"2026-12-11",
				"none",
				false,
				"future-version",
			).value,
		).toBeNull();
	});
});

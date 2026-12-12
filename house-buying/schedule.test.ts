import { describe, it, expect } from "vitest";
import { schedule, validGraph } from "./schedule";
describe("dependency forecasts", () => {
	const tasks = [
		{ id: "A", day: 0, after: [] },
		{ id: "M1", day: 0, after: ["A"] },
		{ id: "M2", day: 1, after: ["M1"] },
		{ id: "L", day: 0, after: ["A"] },
	];
	it("allows parallel work and propagates prerequisite forecasts", () => {
		const s = schedule(tasks, "2026-03-25", "ready", {});
		expect(s.M2.start).toBe("2026-04-01");
		expect(s.L.start).toBe("2026-03-25");
	});
	it("retains actual evidence while moving forecasts with the anchor", () => {
		const d = { M1: { actualEnd: "2026-04-09", contractualDue: "2026-04-03" } };
		expect(schedule(tasks, "2026-04-01", "ready", {}, d).M2.start).toBe(
			"2026-04-09",
		);
		expect(d.M1.contractualDue).toBe("2026-04-03");
	});
	it("does not invent dates without an anchor", () =>
		expect(schedule(tasks, "", "ready", {}).M2.start).toBeNull());
	it("removes not-applicable prerequisites", () =>
		expect(
			schedule(tasks, "2026-03-25", "ready", { M1: "not-applicable" }).M2.start,
		).toBe("2026-03-26"));
	it("does not silently remove a cancelled prerequisite", () =>
		expect(
			schedule(tasks, "2026-03-25", "ready", { M1: "cancelled" }).M2.start,
		).toBe("2026-04-01"));
	it("leaves off-plan completion unknown", () =>
		expect(
			schedule([{ id: "C7", day: 56, after: [] }], "2026-03-25", "offplan", {})
				.C7.start,
		).toBeNull());
	it("validates missing dependencies and duplicate IDs", () => {
		expect(validGraph([{ id: "a", day: 0, after: ["missing"] }])).toBe(false);
		expect(
			validGraph([
				{ id: "a", day: 0, after: [] },
				{ id: "a", day: 0, after: [] },
			]),
		).toBe(false);
	});
	it("uses a later resale completion example and releases off-plan forecasts when completion is recorded", () => {
		expect(
			schedule([{ id: "C7", day: 56, after: [] }], "2026-01-01", "resale", {})
				.C7.relativeStart,
		).toBe(70);
		const result = schedule(
			[
				{ id: "C7", day: 56, after: [] },
				{ id: "P1", day: 70, after: ["C7"] },
			],
			"2026-01-01",
			"offplan",
			{},
			{ C7: { actualEnd: "2026-04-01" } },
		);
		expect(result.P1.start).toBe("2026-04-01");
	});
	it("rejects cycles", () =>
		expect(() =>
			schedule(
				[
					{ id: "a", day: 0, after: ["b"] },
					{ id: "b", day: 0, after: ["a"] },
				],
				"",
				"ready",
				{},
			),
		).toThrow("cycle"));
});

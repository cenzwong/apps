import { describe, expect, it } from "vitest";
import { calendarFile } from "./calendar";
describe("calendar export", () => {
	it("exports all-day dates without user notes or identifiers", () => {
		const text = calendarFile(
			[
				{
					key: "private-user-text",
					date: "2026-12-31",
					kind: "exchange-deadline",
				},
			],
			new Date("2026-12-11T10:20:30Z"),
		);
		expect(text).toContain("DTSTART;VALUE=DATE:20261231\r\n");
		expect(text).toContain("DTEND;VALUE=DATE:20270101\r\n");
		expect(text).not.toContain("private-user-text");
	});
	it("skips invalid dates", () =>
		expect(
			calendarFile(
				[{ key: "x", date: "2026-02-30", kind: "task-deadline" }],
				new Date("2026-01-01T00:00:00Z"),
			),
		).not.toContain("BEGIN:VEVENT"));
});

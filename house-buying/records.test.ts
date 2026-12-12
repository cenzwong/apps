import { describe, expect, it } from "vitest";
import { csvCell, emptyRecords, snagCsv, validRecords } from "./records";
describe("structured records", () => {
	it("accepts empty records and rejects malformed data", () => {
		expect(validRecords(emptyRecords())).toBe(true);
		expect(validRecords({ contacts: [], snags: [{}], maintenance: [] })).toBe(
			false,
		);
	});
	it("escapes CSV text and neutralises spreadsheet formulas", () => {
		expect(csvCell("=1+1")).toBe('"\'=1+1"');
		expect(csvCell('Room "A"')).toBe('"Room ""A"""');
		expect(snagCsv([])).toContain('"Room","Category"');
	});
});

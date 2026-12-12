import { describe, expect, it } from "vitest";
import { mortgage, sdlt, cashflow, addDays, lisa } from "./domain";
describe("financial calculations", () => {
	it("amortises repayment and interest only mortgages", () => {
		expect(mortgage(40000000, 4, 360).payment / 100).toBeCloseTo(1909.66, 2);
		expect(mortgage(40000000, 4, 360, true).payment / 100).toBeCloseTo(
			1333.33,
			2,
		);
		expect(mortgage(40000000, 0, 360).payment / 100).toBeCloseTo(1111.11, 2);
		expect(mortgage(40000000, 1e-14, 360).payment / 100).toBeCloseTo(
			1111.11,
			2,
		);
		expect(mortgage(40000000, 4, 360).balance).toBeCloseTo(0, 4);
		expect(mortgage(40000000, 4, 360, true).balance).toBe(40000000);
		expect((39999500 / 44999500) * 100).toBeCloseTo(88.8888, 3);
		expect(
			mortgage(0, 4, 360).schedule.every(
				(x) => x.payment === 0 && x.balance === 0,
			),
		).toBe(true);
		expect(
			mortgage(40000000, 4, 360).schedule.reduce((n, x) => n + x.principal, 0),
		).toBeCloseTo(40000000, 4);
	});
	it("applies first buyer relief and cliff", () => {
		expect(sdlt(30000000, true)).toBe(0);
		expect(sdlt(45000000, true)).toBe(750000);
		expect(sdlt(50000000, true)).toBe(1000000);
		expect(sdlt(50000100, true)).toBe(1500005);
	});
	it("keeps reservation credits distinct and flags exchange shortfall", () => {
		const x = cashflow(44999500, 5000000, 50000, 10, "exchange");
		expect(x.exchangeDue).toBe(4449950);
		expect(x.completionDue).toBe(500050);
		expect(cashflow(44999500, 5000000, 50000, 15, "exchange").shortfall).toBe(
			1749925,
		);
		expect(cashflow(44999500, 5000000, 0, 10, "unknown").exchangeDue).toBe(
			4499950,
		);
	});
	it("checks dates and LISA anniversaries", () => {
		expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
		expect(addDays("2024-02-30", 1)).toBeNull();
		expect(addDays("9999-12-31", 1)).toBeNull();
		expect(addDays("2026-01-01", Number.MAX_SAFE_INTEGER)).toBeNull();
		expect(
			lisa("2026-12-10", "2027-12-09", 45000000, true, 1000000).net,
		).toBeNull();
		expect(lisa("2026-12-10", "2027-12-10", 45000000, true, 1000000).net).toBe(
			1000000,
		);
		expect(lisa("2024-01-01", "2026-10-28", 45000001, true, 1000000).net).toBe(
			750000,
		);
		expect(lisa("2026-12-10", "2027-12-10", 45000001, true, 1000000).net).toBe(
			800000,
		);
		expect(
			lisa("2024-02-29", "2025-02-28", 45000000, true, 1000000).net,
		).toBeNull();
		expect(lisa("2024-02-29", "2025-03-01", 45000000, true, 1000000).net).toBe(
			1000000,
		);
		expect(
			lisa("2024-01-01", "2025-01-01", 45000000, true, 1000000, "unsupported")
				.net,
		).toBeNull();
	});
});

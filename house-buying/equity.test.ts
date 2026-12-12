import { describe, expect, it } from "vitest";
import { defaultEquity, projectEquity } from "./equity";
describe("equity scenarios", () => {
	it("allows negative growth and reports negative equity", () => {
		const x = projectEquity(30000000, 32000000, 0, 360, true, {
			...defaultEquity,
			years: 1,
			growthPct: -10,
		});
		expect(x?.value).toBe(27000000);
		expect(x?.equity).toBe(-5000000);
	});
	it("subtracts sale costs and secured debt", () => {
		const x = projectEquity(20000000, 0, 0, 360, false, {
			...defaultEquity,
			years: 0,
			otherDebt: 1000000,
			sellingPct: 2,
			sellingFixed: 100000,
			earlyRepaymentCharge: 50000,
		});
		expect(x?.netSale).toBe(18450000);
	});
	it("does not assume an interest-only balloon is repaid after term", () =>
		expect(
			projectEquity(20000000, 10000000, 4, 120, true, {
				...defaultEquity,
				years: 11,
			}),
		).toBeNull());
});

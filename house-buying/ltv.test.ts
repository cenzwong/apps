import { describe, expect, it } from "vitest";
import { tierAmounts, savingsTarget, addMonths, availableSavings } from "./ltv";
import { makeLedger } from "./ledger";
describe("LTV and savings targets", () => {
	it("uses lender valuation for tiers and captures downvaluation", () => {
		expect(
			tierAmounts(44999500, 44999500, 5000000, 0).find((x) => x.tier === 85)
				?.cash,
		).toBe(6749925);
		expect(
			tierAmounts(44999500, 43000000, 5000000, 0).find((x) => x.tier === 90),
		).toEqual({
			tier: 90,
			maxLoan: 38700000,
			cash: 6299500,
			additional: 1299500,
		});
	});
	it("includes financed fees in the LTV cash requirement", () =>
		expect(
			tierAmounts(40000000, 40000000, 4000000, 100000).find(
				(x) => x.tier === 90,
			)?.cash,
		).toBe(4100000));
	it("clamps month ends and does not invent savings dates", () => {
		expect(addMonths("2024-01-31", 1)).toBe("2024-02-29");
		expect(addMonths("0099-12-31", 1)).toBe("0100-01-31");
		expect(savingsTarget(10000, 5000, 0, "2026-12-11").date).toBeNull();
		expect(savingsTarget(10000, 5000, 2500, "2026-12-11").date).toBe(
			"2027-02-11",
		);
	});
	it("does not treat LISA funds as an emergency cash reserve", () => {
		const ledger = makeLedger();
		ledger.reserve = 1000;
		ledger.funds = [
			{
				id: "l",
				name: "LISA",
				kind: "lisa",
				amount: null,
				availableDate: "2026-12-01",
				confirmed: true,
			},
		];
		expect(
			availableSavings(ledger, "2026-12-11", { "buyer-1": 5000 }),
		).toBeNull();
	});
	it("excludes unconfirmed and future funds, retaining emergency cash", () => {
		const ledger = makeLedger();
		ledger.reserve = 1000;
		ledger.funds = [
			{
				id: "a",
				name: "Cash",
				kind: "cash",
				amount: 5000,
				availableDate: "2026-12-01",
				confirmed: true,
			},
			{
				id: "b",
				name: "Gift",
				kind: "gift",
				amount: 5000,
				availableDate: "2026-12-12",
				confirmed: true,
			},
		];
		expect(availableSavings(ledger, "2026-12-11", {})).toBe(4000);
	});
});

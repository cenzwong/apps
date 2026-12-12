import { describe, expect, it } from "vitest";
import { defaultOverpayment, simulateOverpayment } from "./overpayment";
const assumptions = {
	...defaultOverpayment(4, 360),
	startDate: "2026-01-31",
	monthlyExtra: 100000,
	lumpAmount: 500000,
	lumpMonth: 6,
	allowance: 1000000,
	firstPeriodAllowance: 1000000,
	resetDate: "2027-01-31",
	ercPct: 3,
	horizon: 120,
};
describe("overpayment simulation", () => {
	it("caps extra payment at balance and never produces negative debt", () => {
		const a = { ...assumptions, lumpAmount: 100000000, lumpMonth: 1 };
		const x = simulateOverpayment(10000000, 4, 360, false, a);
		expect(x?.balance).toBe(0);
		expect(x?.extra).toBeLessThanOrEqual(10000000);
		expect(x?.payoffMonth).toBe(1);
	});
	it("reduces interest versus the same rate path without overpayments", () => {
		const x = simulateOverpayment(40000000, 4, 360, false, assumptions);
		const base = simulateOverpayment(
			40000000,
			4,
			360,
			false,
			assumptions,
			false,
		);
		expect(x!.interest).toBeLessThan(base!.interest);
		expect(x!.balance).toBeLessThan(base!.balance);
	});
	it("leaves charges unknown if contractual allowance is missing", () => {
		const x = simulateOverpayment(40000000, 4, 360, false, {
			...assumptions,
			allowance: null,
		});
		expect(x?.erc).toBeNull();
	});
	it("applies the user-supplied annual allowance and fee only to excess", () => {
		const a = {
			...assumptions,
			monthlyExtra: 10000,
			lumpAmount: 0,
			allowance: 10000,
			firstPeriodAllowance: 10000,
			ercPct: 10,
			horizon: 2,
		};
		expect(simulateOverpayment(10000000, 0, 360, false, a)?.erc).toBe(1000);
	});
	it("adds a financed switching fee to the balance at the deal boundary", () => {
		const a = {
			...assumptions,
			monthlyExtra: 0,
			lumpAmount: 0,
			dealMonths: 1,
			followRate: 0,
			switchFee: 120000,
			switchFinanced: true,
			horizon: 2,
		};
		const x = simulateOverpayment(12000000, 0, 120, false, a);
		expect(x?.balanceAtSwitch).toBe(11900000);
		expect(x?.switchFeePaid).toBe(120000);
		expect(x?.balance).toBeGreaterThan(11800000);
	});
});

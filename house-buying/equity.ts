import { mortgage } from "./domain";
export type EquityAssumptions = {
	years: number;
	growthPct: number;
	otherDebt: number;
	sellingPct: number;
	sellingFixed: number;
	earlyRepaymentCharge: number;
};
export const defaultEquity: EquityAssumptions = {
	years: 5,
	growthPct: 0,
	otherDebt: 0,
	sellingPct: 0,
	sellingFixed: 0,
	earlyRepaymentCharge: 0,
};
export function validEquity(x: unknown): x is EquityAssumptions {
	if (!x || typeof x !== "object" || Array.isArray(x)) return false;
	const a = x as EquityAssumptions;
	return (
		Number.isInteger(a.years) &&
		a.years >= 0 &&
		a.years <= 50 &&
		Number.isFinite(a.growthPct) &&
		a.growthPct > -100 &&
		a.growthPct <= 100 &&
		Number.isFinite(a.sellingPct) &&
		a.sellingPct >= 0 &&
		a.sellingPct <= 100 &&
		[a.otherDebt, a.sellingFixed, a.earlyRepaymentCharge].every(
			(v) => Number.isSafeInteger(v) && v >= 0,
		)
	);
}
export function projectEquity(
	price: number,
	loan: number,
	rate: number,
	term: number,
	interestOnly: boolean,
	a: EquityAssumptions,
) {
	if (!validEquity(a)) throw new Error("Invalid projection assumptions");
	const month = a.years * 12;
	if (interestOnly && month > term) return null;
	const schedule = mortgage(loan, rate, term, interestOnly).schedule;
	const balance =
		month === 0 ? loan : month > term ? 0 : schedule[month - 1].balance;
	const value = price * (1 + a.growthPct / 100) ** a.years;
	if (!Number.isFinite(value) || value > Number.MAX_SAFE_INTEGER) return null;
	const equity = value - balance - a.otherDebt;
	const sellingCost =
		(value * a.sellingPct) / 100 + a.sellingFixed + a.earlyRepaymentCharge;
	return { value, balance, equity, sellingCost, netSale: equity - sellingCost };
}

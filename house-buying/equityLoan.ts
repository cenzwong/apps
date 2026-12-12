import { mortgage } from "./domain";
export type EquityLoanSegment = {
	id: string;
	startMonth: number;
	annualRate: number;
	monthlyFee: number;
};
export type EquityLoanAssumptions = {
	enabled: boolean;
	fractionPct: number;
	redemptionPct: number;
	interestFreeMonths: number;
	horizon: number;
	growthPct: number;
	upfrontFee: number;
	segments: EquityLoanSegment[];
};
export const defaultEquityLoan: EquityLoanAssumptions = {
	enabled: false,
	fractionPct: 0,
	redemptionPct: 0,
	interestFreeMonths: 0,
	horizon: 60,
	growthPct: 0,
	upfrontFee: 0,
	segments: [{ id: "initial", startMonth: 1, annualRate: 0, monthlyFee: 0 }],
};
export function validEquityLoan(x: unknown): x is EquityLoanAssumptions {
	if (!x || typeof x !== "object" || Array.isArray(x)) return false;
	const a = x as EquityLoanAssumptions;
	return (
		typeof a.enabled === "boolean" &&
		[a.fractionPct, a.redemptionPct].every(
			(v) => Number.isFinite(v) && v >= 0 && v <= 100,
		) &&
		Number.isInteger(a.interestFreeMonths) &&
		a.interestFreeMonths >= 0 &&
		a.interestFreeMonths <= 1200 &&
		Number.isInteger(a.horizon) &&
		a.horizon >= 1 &&
		a.horizon <= 1200 &&
		Number.isFinite(a.growthPct) &&
		a.growthPct > -100 &&
		a.growthPct <= 100 &&
		Number.isSafeInteger(a.upfrontFee) &&
		a.upfrontFee >= 0 &&
		Array.isArray(a.segments) &&
		a.segments.length > 0 &&
		a.segments.length <= 40 &&
		a.segments.every(
			(s) =>
				s &&
				typeof s.id === "string" &&
				s.id.length > 0 &&
				Number.isInteger(s.startMonth) &&
				s.startMonth >= 1 &&
				s.startMonth <= 1200 &&
				Number.isFinite(s.annualRate) &&
				s.annualRate >= 0 &&
				s.annualRate <= 1000 &&
				Number.isSafeInteger(s.monthlyFee) &&
				s.monthlyFee >= 0,
		) &&
		new Set(a.segments.map((s) => s.id)).size === a.segments.length &&
		new Set(a.segments.map((s) => s.startMonth)).size === a.segments.length &&
		a.segments.some((s) => s.startMonth === 1)
	);
}
/** Generic equity loan, interest on the original advance and fees paid monthly. */
export function compareEquityLoan(
	price: number,
	deposit: number,
	loan: number,
	rate: number,
	term: number,
	interestOnly: boolean,
	a: EquityLoanAssumptions,
) {
	if (!validEquityLoan(a) || !a.enabled || a.horizon > term || price <= 0)
		return null;
	const advance = Math.round((price * a.fractionPct) / 100);
	if (advance > price - deposit || advance > loan) return null;
	const baseline = mortgage(loan, rate, term, interestOnly).schedule;
	const withEquity = mortgage(
		loan - advance,
		rate,
		term,
		interestOnly,
	).schedule;
	let equityCharges = a.upfrontFee;
	const segments = [...a.segments].sort((x, y) => x.startMonth - y.startMonth);
	for (let month = 1; month <= a.horizon; month++) {
		const segment = segments.filter((s) => s.startMonth <= month).at(-1);
		if (!segment) return null;
		equityCharges +=
			segment.monthlyFee +
			(month <= a.interestFreeMonths
				? 0
				: (advance * segment.annualRate) / 1200);
	}
	const base = baseline.slice(0, a.horizon),
		alt = withEquity.slice(0, a.horizon);
	const sum = (items: typeof base, key: "payment" | "interest") =>
		items.reduce((n, x) => n + x[key], 0);
	const futureValue = price * (1 + a.growthPct / 100) ** (a.horizon / 12);
	const redemption = (futureValue * a.redemptionPct) / 100;
	const baseInterest = sum(base, "interest"),
		equityMortgageInterest = sum(alt, "interest");
	const equityCost =
		equityMortgageInterest + equityCharges + redemption - advance;
	const costDifference = baseInterest - equityCost;
	const requiredRedemption =
		baseInterest - equityMortgageInterest - equityCharges + advance;
	const breakEvenGrowth =
		a.redemptionPct > 0 && requiredRedemption > 0
			? (Math.pow(
					requiredRedemption / ((price * a.redemptionPct) / 100),
					12 / a.horizon,
				) -
					1) *
				100
			: null;
	if (
		![futureValue, redemption, equityCharges, costDifference].every(
			Number.isFinite,
		)
	)
		return null;
	return {
		advance,
		futureValue,
		redemption,
		baseInterest,
		equityMortgageInterest,
		equityCharges,
		costDifference,
		breakEvenGrowth,
		basePayments: sum(base, "payment"),
		equityPayments: sum(alt, "payment"),
		baseBalance: base.at(-1)?.balance ?? loan,
		equityBalance: alt.at(-1)?.balance ?? loan - advance,
	};
}

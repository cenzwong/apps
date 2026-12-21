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
	/** Optional comparison-only mortgage interest-rate override (percentage points). */
	comparisonRatePct?: number;
	/** Extra monthly mortgage principal payment, GBP pence; same for both options. */
	monthlyOverpayment?: number;
	/** One-off mortgage principal payment, GBP pence; same for both options. */
	lumpOverpayment?: number;
	lumpMonth?: number;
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
		(a.comparisonRatePct === undefined ||
			(Number.isFinite(a.comparisonRatePct) &&
				a.comparisonRatePct >= 0 && a.comparisonRatePct <= 100)) &&
		[a.monthlyOverpayment, a.lumpOverpayment].every(
			(v) => v === undefined || (Number.isSafeInteger(v) && v >= 0),
		) &&
		(a.lumpMonth === undefined ||
			(Number.isInteger(a.lumpMonth) && a.lumpMonth >= 1 && a.lumpMonth <= 1200)) &&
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
/**
 * Constant-rate mortgage, with voluntary overpayments used to reduce the term,
 * never the contractual instalment. Both financing options receive the same
 * requested extras; paid extras are capped by the remaining mortgage balance.
 * Lender allowances, penalties and fees are intentionally excluded.
 */
function mortgageWithOverpayments(
	principal: number,
	rate: number,
	term: number,
	interestOnly: boolean,
	horizon: number,
	monthlyExtra: number,
	lumpExtra: number,
	lumpMonth: number,
) {
	const scheduledPayment = mortgage(principal, rate, term, interestOnly).payment;
	const r = rate / 1200;
	let balance = principal;
	let interest = 0;
	let payments = 0;
	let extraPayments = 0;
	for (let month = 1; month <= horizon; month++) {
		if (balance <= 0) break;
		const charge = balance * r;
		const regular = interestOnly
			? charge
			: Math.min(balance + charge, scheduledPayment);
		const principalPaid = interestOnly ? 0 : Math.min(balance, Math.max(0, regular - charge));
		balance = Math.max(0, balance - principalPaid);
		const extra = Math.min(balance, monthlyExtra + (month === lumpMonth ? lumpExtra : 0));
		balance = Math.max(0, balance - extra);
		interest += charge;
		payments += regular;
		extraPayments += extra;
	}
	return { interest, payments, extraPayments, balance };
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
	const effectiveRate = a.comparisonRatePct ?? rate;
	const monthlyExtra = a.monthlyOverpayment ?? 0;
	const lumpExtra = a.lumpOverpayment ?? 0;
	const lumpMonth = a.lumpMonth ?? a.horizon;
	const baseline = mortgageWithOverpayments(
		loan, effectiveRate, term, interestOnly, a.horizon, monthlyExtra, lumpExtra, lumpMonth,
	);
	const withEquity = mortgageWithOverpayments(
		loan - advance, effectiveRate, term, interestOnly, a.horizon, monthlyExtra, lumpExtra, lumpMonth,
	);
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
	const futureValue = price * (1 + a.growthPct / 100) ** (a.horizon / 12);
	const redemption = (futureValue * a.redemptionPct) / 100;
	const baseInterest = baseline.interest,
		equityMortgageInterest = withEquity.interest;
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
		basePayments: baseline.payments,
		equityPayments: withEquity.payments,
		baseExtraPayments: baseline.extraPayments,
		equityExtraPayments: withEquity.extraPayments,
		baseBalance: baseline.balance,
		equityBalance: withEquity.balance,
		effectiveRate,
	};
}

import { addDays } from "./domain";
import { addMonths } from "./ltv";
export type OverpaymentAssumptions = {
	startDate: string;
	monthlyExtra: number;
	lumpAmount: number;
	lumpMonth: number;
	mode: "reduce-term" | "reduce-payment";
	allowance: number | null;
	firstPeriodAllowance: number | null;
	resetDate: string;
	ercPct: number | null;
	dealMonths: number;
	followRate: number;
	switchFee: number;
	switchFinanced: boolean;
	horizon: number;
	switchValuation: number | null;
};
const money = (n: unknown) => Number.isSafeInteger(n) && Number(n) >= 0;
export function validOverpayment(x: unknown): x is OverpaymentAssumptions {
	if (!x || typeof x !== "object" || Array.isArray(x)) return false;
	const a = x as OverpaymentAssumptions;
	return (
		typeof a.startDate === "string" &&
		(a.startDate === "" || addDays(a.startDate, 0) !== null) &&
		typeof a.resetDate === "string" &&
		(a.resetDate === "" || addDays(a.resetDate, 0) !== null) &&
		[a.monthlyExtra, a.lumpAmount, a.switchFee].every(money) &&
		[a.allowance, a.firstPeriodAllowance, a.switchValuation].every(
			(v) => v === null || money(v),
		) &&
		Number.isInteger(a.lumpMonth) &&
		a.lumpMonth >= 0 &&
		a.lumpMonth <= 1200 &&
		["reduce-term", "reduce-payment"].includes(a.mode) &&
		Number.isInteger(a.dealMonths) &&
		a.dealMonths >= 1 &&
		a.dealMonths <= 1200 &&
		Number.isInteger(a.horizon) &&
		a.horizon >= 1 &&
		a.horizon <= 1200 &&
		Number.isFinite(a.followRate) &&
		a.followRate >= 0 &&
		a.followRate <= 1000 &&
		(a.ercPct === null ||
			(Number.isFinite(a.ercPct) && a.ercPct >= 0 && a.ercPct <= 100)) &&
		typeof a.switchFinanced === "boolean"
	);
}
export function defaultOverpayment(
	rate: number,
	term: number,
): OverpaymentAssumptions {
	return {
		startDate: "",
		monthlyExtra: 0,
		lumpAmount: 0,
		lumpMonth: 0,
		mode: "reduce-term",
		allowance: null,
		firstPeriodAllowance: null,
		resetDate: "",
		ercPct: null,
		dealMonths: Math.min(60, term),
		followRate: rate,
		switchFee: 0,
		switchFinanced: false,
		horizon: Math.min(120, term),
		switchValuation: null,
	};
}
type Run = {
	balance: number;
	interest: number;
	payments: number;
	extra: number;
	erc: number | null;
	switchFeePaid: number;
	payoffMonth: number | null;
	payoffDate: string | null;
	balanceAtSwitch: number | null;
	monthly: {
		month: number;
		balance: number;
		interest: number;
		extra: number;
	}[];
};
function payment(
	balance: number,
	rate: number,
	months: number,
	interestOnly: boolean,
) {
	const r = rate / 1200;
	if (interestOnly) return balance * r;
	return r === 0
		? balance / months
		: (balance * r) / -Math.expm1(-months * Math.log1p(r));
}
/**
 * User-specified allowance is a fixed cash amount per allowance year. The
 * first-period allowance is the remaining amount at the simulation start.
 * Charges on excess are unknown when allowance/reset/charge assumptions are
 * missing. The model never assumes a universal percentage allowance.
 */
export function simulateOverpayment(
	loan: number,
	rate: number,
	term: number,
	interestOnly: boolean,
	a: OverpaymentAssumptions,
	withExtra = true,
): Run | null {
	if (
		!validOverpayment(a) ||
		!Number.isSafeInteger(loan) ||
		loan < 0 ||
		!Number.isFinite(rate) ||
		rate < 0 ||
		rate > 1000 ||
		!Number.isInteger(term) ||
		term < 1 ||
		term > 1200 ||
		a.horizon > term ||
		a.dealMonths > term ||
		!a.startDate
	)
		return null;
	let balance = loan,
		interest = 0,
		payments = 0,
		extra = 0,
		erc: number | null = 0,
		switchFeePaid = 0,
		payoffMonth: number | null = null,
		balanceAtSwitch: number | null = null;
	let scheduled = payment(balance, rate, term, interestOnly),
		used = 0,
		period = 0;
	const allowanceKnown =
		a.allowance !== null && a.firstPeriodAllowance !== null && !!a.resetDate;
	let nextReset = a.resetDate || "";
	if (nextReset) {
		let years = 0;
		while (nextReset <= a.startDate && years < 100) {
			years++;
			nextReset = addMonths(a.resetDate, years * 12) || "";
			if (!nextReset) break;
		}
	}
	const monthly: Run["monthly"] = [];
	for (let month = 1; month <= a.horizon; month++) {
		if (balance <= 0) {
			payoffMonth = payoffMonth ?? month - 1;
			break;
		}
		const date = addMonths(a.startDate, month - 1);
		if (!date) return null;
		while (nextReset && date >= nextReset) {
			used = 0;
			period++;
			const following = addMonths(nextReset, 12);
			if (!following || following <= nextReset) {
				nextReset = "";
				break;
			}
			nextReset = following;
		}
		const activeRate = month <= a.dealMonths ? rate : a.followRate;
		if (month === a.dealMonths + 1) {
			balanceAtSwitch = balance;
			switchFeePaid = a.switchFee;
			if (a.switchFinanced) balance += a.switchFee;
			scheduled = payment(balance, activeRate, term - month + 1, interestOnly);
		} else if (a.mode === "reduce-payment" || interestOnly)
			scheduled = payment(balance, activeRate, term - month + 1, interestOnly);
		const charge = (balance * activeRate) / 1200;
		const regular = Math.min(balance + charge, scheduled);
		const principal = interestOnly
			? 0
			: Math.max(0, Math.min(balance, regular - charge));
		balance = Math.max(0, balance - principal);
		const requested = withExtra
			? a.monthlyExtra + (month === a.lumpMonth ? a.lumpAmount : 0)
			: 0;
		const actual = Math.min(balance, requested);
		balance = Math.max(0, balance - actual);
		if (actual > 0) {
			if (a.ercPct === 0) {
				/* known zero charge */
			} else if (!allowanceKnown || a.ercPct === null) {
				erc = null;
			} else {
				const limit = period === 0 ? a.firstPeriodAllowance! : a.allowance!;
				const excess =
					Math.max(0, used + actual - limit) - Math.max(0, used - limit);
				if (erc !== null) erc += (excess * a.ercPct) / 100;
			}
			used += actual;
		}
		interest += charge;
		payments += regular;
		extra += actual;
		monthly.push({ month, balance, interest: charge, extra: actual });
		if (balance <= 1e-7) {
			balance = 0;
			payoffMonth = month;
			break;
		}
	}
	return {
		balance,
		interest,
		payments,
		extra,
		erc,
		switchFeePaid,
		payoffMonth,
		payoffDate: payoffMonth ? addMonths(a.startDate, payoffMonth - 1) : null,
		balanceAtSwitch,
		monthly,
	};
}

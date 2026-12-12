import { addDays } from "./domain";
import type { LedgerInputs } from "./ledger";
export const tiers = [95, 90, 85, 80, 75, 60] as const;
export function tierAmounts(
	price: number,
	valuation: number,
	deposit: number,
	financedFee: number,
) {
	if (
		![price, valuation, deposit, financedFee].every(
			(x) => Number.isSafeInteger(x) && x >= 0,
		) ||
		valuation === 0 ||
		deposit > price
	)
		throw new Error("Invalid LTV inputs");
	return tiers.map((tier) => {
		const maxLoan = Math.floor((valuation * tier) / 100);
		const cash = Math.max(0, price + financedFee - maxLoan);
		return { tier, maxLoan, cash, additional: Math.max(0, cash - deposit) };
	});
}
/** Existing confirmed, dated funds only. Unknown reserve or a confirmed unknown source prevents an estimate. */
export function availableSavings(
	ledger: LedgerInputs | undefined,
	today: string,
	lisaNets: Record<string, number | null>,
	lisaDates: Record<string, string> = {},
): number | null {
	if (
		!ledger ||
		ledger.reserve === null ||
		!addDays(today, 0) ||
		!ledger.funds.some((f) => f.confirmed)
	)
		return null;
	let cash = 0,
		lisa = 0;
	for (const source of ledger.funds.filter((f) => f.confirmed)) {
		const value =
			source.kind === "lisa"
				? lisaNets[source.buyerId || "buyer-1"]
				: source.amount;
		const date =
			source.kind === "lisa"
				? lisaDates[source.buyerId || "buyer-1"] || source.availableDate
				: source.availableDate;
		if (!date || value == null) return null;
		if (date <= today) {
			if (source.kind === "lisa") lisa += value;
			else cash += value;
		}
	}
	if (cash < ledger.reserve) return null;
	return cash - ledger.reserve + lisa;
}
/** Month-end clamps to the final day of the resulting month; no interest assumed. */
export function addMonths(date: string, months: number): string | null {
	if (
		!addDays(date, 0) ||
		!Number.isSafeInteger(months) ||
		months < 0 ||
		months > 12000
	)
		return null;
	const [year, month, day] = date.split("-").map(Number);
	const start = new Date(0);
	start.setUTCHours(0, 0, 0, 0);
	start.setUTCFullYear(year, month - 1 + months, 1);
	if (!Number.isFinite(start.valueOf()) || start.getUTCFullYear() > 9999)
		return null;
	const endOfMonth = new Date(start.valueOf());
	endOfMonth.setUTCMonth(endOfMonth.getUTCMonth() + 1, 0);
	const last = endOfMonth.getUTCDate();
	start.setUTCDate(Math.min(day, last));
	return start.toISOString().slice(0, 10);
}
export function savingsTarget(
	target: number,
	current: number | null,
	monthly: number | null,
	today: string,
) {
	if (current === null) return { shortfall: null, months: null, date: null };
	const shortfall = Math.max(0, target - current);
	if (shortfall === 0) return { shortfall, months: 0, date: today };
	if (monthly === null || monthly <= 0)
		return { shortfall, months: null, date: null };
	const months = Math.ceil(shortfall / monthly);
	return { shortfall, months, date: addMonths(today, months) };
}

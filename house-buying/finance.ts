/** Illustrative same-horizon comparison, with a user-supplied rate after the initial period. */
export type Product = {
	rate: number;
	initialMonths: number;
	followOnRate: number;
	fee: number;
	feeFinanced: boolean;
	cashback: number;
	cashbackMonth: number;
};
export function compareProduct(
	principal: number,
	term: number,
	horizon: number,
	p: Product,
	interestOnly = false,
) {
	if (
		!Number.isSafeInteger(principal) ||
		principal < 0 ||
		!Number.isInteger(term) ||
		term < 1 ||
		!Number.isInteger(horizon) ||
		horizon < 1 ||
		horizon > term ||
		![p.rate, p.followOnRate].every((x) => Number.isFinite(x) && x >= 0) ||
		!Number.isInteger(p.initialMonths) ||
		p.initialMonths < 1 ||
		!Number.isSafeInteger(p.fee) ||
		p.fee < 0 ||
		!Number.isSafeInteger(p.cashback) ||
		p.cashback < 0 ||
		!Number.isInteger(p.cashbackMonth) ||
		p.cashbackMonth < 0
	)
		throw new Error("Invalid product");
	let balance = principal + (p.feeFinanced ? p.fee : 0),
		interest = 0,
		payments = 0;
	let monthly = 0,
		initialPayment = 0;
	for (let month = 1; month <= horizon; month++) {
		const rate = month <= p.initialMonths ? p.rate : p.followOnRate,
			r = rate / 1200,
			remaining = term - month + 1;
		if (month === 1 || month === p.initialMonths + 1) {
			monthly = interestOnly
				? balance * r
				: r === 0
					? balance / remaining
					: (balance * r) / -Math.expm1(-remaining * Math.log1p(r));
			if (month === 1) initialPayment = monthly;
		}
		const charge = balance * r;
		const paid = Math.min(balance + charge, monthly);
		balance = Math.max(0, balance + charge - paid);
		interest += charge;
		payments += paid;
	}
	const cashback =
		p.cashbackMonth > 0 && p.cashbackMonth <= horizon ? p.cashback : 0;
	return {
		initialPayment,
		balance,
		interest,
		payments,
		principalRepaid: principal + (p.feeFinanced ? p.fee : 0) - balance,
		financingCost: interest + p.fee - cashback,
		cashback,
	};
}
/** Unknown inputs remain unknown; savings and LISA are separate sources. */
export function fundingSummary(
	deposit: number,
	cash: number | null,
	lisaNet: number | null,
	fees: number | null,
	tax: number | null,
	reserve: number | null,
) {
	if ([cash, lisaNet, fees, tax, reserve].some((x) => x === null)) return null;
	const available = cash! + lisaNet! - reserve!;
	const required = deposit + fees! + tax!;
	return { available, required, gap: available - required };
}

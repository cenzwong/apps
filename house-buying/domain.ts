/** Amounts are integer pence. Calculations use unrounded floating-point pence. */
export function mortgage(
	loan: number,
	rate: number,
	months: number,
	interestOnly = false,
) {
	if (
		!Number.isSafeInteger(loan) ||
		loan < 0 ||
		!Number.isFinite(rate) ||
		rate < 0 ||
		rate > 1000 ||
		!Number.isInteger(months) ||
		months < 1 ||
		months > 1200
	)
		throw new Error("Invalid mortgage assumptions");
	const r = rate / 1200;
	const payment = interestOnly
		? loan * r
		: r === 0
			? loan / months
			: (loan * r) / -Math.expm1(-months * Math.log1p(r));
	let balance = loan;
	let interest = 0;
	const annual: { month: number; balance: number; interest: number }[] = [];
	const schedule: {
		month: number;
		payment: number;
		interest: number;
		principal: number;
		balance: number;
	}[] = [];
	for (let m = 1; m <= months; m++) {
		const charge = balance * r;
		const paid = interestOnly ? charge : Math.min(balance + charge, payment);
		const principal = interestOnly
			? 0
			: Math.max(0, Math.min(balance, paid - charge));
		interest += charge;
		balance = Math.max(0, balance - principal);
		schedule.push({
			month: m,
			payment: paid,
			interest: charge,
			principal,
			balance,
		});
		if (m % 12 === 0 || m === months)
			annual.push({ month: m, balance, interest });
	}
	return { payment, balance, interest, annual, schedule };
}
export function sdlt(price: number, firstTime: boolean) {
	if (!Number.isSafeInteger(price) || price < 0)
		throw new Error("Invalid price");
	if (firstTime && price <= 50_000_000)
		return Math.max(0, price - 30_000_000) * 0.05;
	const bands = [
		[12_500_000, 0],
		[25_000_000, 0.02],
		[92_500_000, 0.05],
		[150_000_000, 0.1],
		[Infinity, 0.12],
	];
	let previous = 0,
		tax = 0;
	for (const [limit, rate] of bands) {
		tax += Math.max(0, Math.min(price, limit) - previous) * rate;
		previous = limit;
	}
	return tax;
}
export function cashflow(
	price: number,
	deposit: number,
	fee: number,
	exchangePct: number,
	credit: "exchange" | "completion" | "none" | "unknown",
) {
	if (
		![price, deposit, fee].every((x) => Number.isSafeInteger(x) && x >= 0) ||
		deposit > price ||
		!Number.isFinite(exchangePct) ||
		exchangePct < 0 ||
		exchangePct > 100
	)
		throw new Error("Invalid cash-flow assumptions");
	const exchange = Math.round((price * exchangePct) / 100);
	const shortfall = Math.max(0, exchange - deposit);
	if (
		shortfall > 0 ||
		(credit === "unknown" && fee > 0) ||
		(credit === "exchange" && fee > exchange) ||
		(credit === "completion" && fee > Math.max(0, deposit - exchange))
	)
		return { exchange, shortfall, exchangeDue: null, completionDue: null };
	return {
		exchange,
		shortfall,
		exchangeDue: Math.max(0, exchange - (credit === "exchange" ? fee : 0)),
		completionDue: Math.max(
			0,
			deposit - exchange - (credit === "completion" ? fee : 0),
		),
	};
}
export function addDays(date: string, days: number): string | null {
	if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isSafeInteger(days))
		return null;
	const d = new Date(`${date}T00:00:00Z`);
	if (!Number.isFinite(d.valueOf()) || d.toISOString().slice(0, 10) !== date)
		return null;
	d.setUTCDate(d.getUTCDate() + days);
	if (!Number.isFinite(d.valueOf())) return null;
	const result = d.toISOString();
	return /^\d{4}-\d\d-\d\dT/.test(result) ? result.slice(0, 10) : null;
}
export function lisa(
	first: string,
	withdrawal: string,
	price: number,
	eligible: boolean | null,
	amount: number,
	ruleVersion = "lisa-2026-10-29",
) {
	if (ruleVersion !== "lisa-2026-10-29")
		return {
			status:
				"This LISA rule version is not supported; choose an available version explicitly",
			net: null,
		};
	if (
		!addDays(first, 0) ||
		!addDays(withdrawal, 0) ||
		eligible === null ||
		!Number.isSafeInteger(price) ||
		price < 0 ||
		!Number.isSafeInteger(amount) ||
		amount < 0
	)
		return { status: "Needs confirmation", net: null };
	if (amount > price)
		return {
			status:
				"Requested gross withdrawal exceeds the purchase price; excluded from funds",
			net: null,
		};
	if (first < "2017-04-06" || withdrawal < "2017-04-06")
		return {
			status: "Withdrawal date is outside the supported LISA rule period",
			net: null,
		};
	const [year, month, day] = first.split("-").map(Number);
	const anniversary = new Date(Date.UTC(year + 1, month - 1, day));
	if (
		month === 2 &&
		day === 29 &&
		withdrawal.slice(5) === "02-28" &&
		Number(withdrawal.slice(0, 4)) === year + 1
	)
		return {
			status:
				"Leap-day anniversary needs provider confirmation; excluded from funds",
			net: null,
		};
	if (withdrawal < anniversary.toISOString().slice(0, 10) || !eligible)
		return { status: "Not confirmed eligible; excluded from funds", net: null };
	const charge =
		price <= 45_000_000 ? 0 : withdrawal >= "2026-10-29" ? 0.2 : 0.25;
	return {
		status: `${charge ? `${charge * 100}% charge on gross withdrawal` : "Potentially charge-free, subject to provider confirmation"}${withdrawal > "2026-12-11" ? "; future rules may change" : ""}`,
		net: Math.round(amount * (1 - charge)),
	};
}

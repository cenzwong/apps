import { mortgage } from "./domain";
export type Budget = {
	buyer1: number | null;
	buyer2: number | null;
	secondBuyer: boolean;
	nonHousing: number | null;
	council: number | null;
	estate: number | null;
	insurance: number | null;
	utilities: number | null;
	broadband: number | null;
	commute: number | null;
	maintenance: number | null;
	otherHousing: number | null;
	emergencyCash: number | null;
	rateIncrease: number;
	incomeReduction: number;
};
export function makeBudget(income = 0, expenses = 0, housing = 0): Budget {
	return {
		buyer1: income || null,
		buyer2: null,
		secondBuyer: false,
		nonHousing: expenses || null,
		council: null,
		estate: null,
		insurance: null,
		utilities: null,
		broadband: null,
		commute: null,
		maintenance: null,
		otherHousing: housing || null,
		emergencyCash: null,
		rateIncrease: 2,
		incomeReduction: 10,
	};
}
export function validBudget(value: unknown): value is Budget {
	if (!value || typeof value !== "object" || Array.isArray(value)) return false;
	const b = value as Budget;
	const amounts = [
		"buyer1",
		"buyer2",
		"nonHousing",
		"council",
		"estate",
		"insurance",
		"utilities",
		"broadband",
		"commute",
		"maintenance",
		"otherHousing",
		"emergencyCash",
	] as const;
	return (
		amounts.every(
			(k) => b[k] === null || (Number.isSafeInteger(b[k]) && b[k]! >= 0),
		) &&
		typeof b.secondBuyer === "boolean" &&
		Number.isFinite(b.rateIncrease) &&
		b.rateIncrease >= 0 &&
		b.rateIncrease <= 1000 &&
		Number.isFinite(b.incomeReduction) &&
		b.incomeReduction >= 0 &&
		b.incomeReduction <= 100
	);
}
export function householdBudget(
	b: Budget,
	loan: number,
	rate: number,
	term: number,
	interestOnly: boolean,
) {
	if (!validBudget(b)) throw new Error("Invalid budget");
	const costs = [
		b.nonHousing,
		b.council,
		b.estate,
		b.insurance,
		b.utilities,
		b.broadband,
		b.commute,
		b.maintenance,
		b.otherHousing,
	];
	const net =
		b.buyer1 === null || (b.secondBuyer && b.buyer2 === null)
			? null
			: b.buyer1 + (b.secondBuyer ? b.buyer2! : 0);
	const other = costs.some((x) => x === null)
		? null
		: costs.reduce<number>((sum, x) => sum + x!, 0);
	const monthly = mortgage(loan, rate, term, interestOnly).payment;
	const housing = [
		b.council,
		b.estate,
		b.insurance,
		b.utilities,
		b.broadband,
		b.commute,
		b.maintenance,
		b.otherHousing,
	];
	const housingCosts = housing.some((x) => x === null)
		? null
		: monthly + housing.reduce<number>((sum, x) => sum + x!, 0);
	const surplus = net === null || other === null ? null : net - other - monthly;
	const stressedRate = Math.min(1000, rate + b.rateIncrease);
	const stressPayment = mortgage(
		loan,
		stressedRate,
		term,
		interestOnly,
	).payment;
	const stressedSurplus =
		net === null || other === null
			? null
			: net * (1 - b.incomeReduction / 100) - other - stressPayment;
	const months =
		b.emergencyCash === null || other === null || other + monthly <= 0
			? null
			: b.emergencyCash / (other + monthly);
	return {
		net,
		monthly,
		housingCosts,
		surplus,
		housingRatio:
			net && housingCosts !== null ? (housingCosts / net) * 100 : null,
		stressPayment,
		stressedRate,
		stressedSurplus,
		months,
	};
}

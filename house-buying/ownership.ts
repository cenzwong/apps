import { mortgage } from "./domain";
import { projectEquity, type EquityAssumptions } from "./equity";
import type { Budget } from "./budget";
export type Replacement = {
	id: string;
	name: string;
	amount: number | null;
	firstYear: number;
	intervalYears: number;
};
export type OwnershipAssumptions = {
	inflationPct: number;
	discountPct: number;
	costsComplete: boolean;
	replacements: Replacement[];
};
export const defaultOwnership: OwnershipAssumptions = {
	inflationPct: 0,
	discountPct: 0,
	costsComplete: false,
	replacements: [],
};
export function validOwnership(x: unknown): x is OwnershipAssumptions {
	if (!x || typeof x !== "object" || Array.isArray(x)) return false;
	const a = x as OwnershipAssumptions;
	return (
		Number.isFinite(a.inflationPct) &&
		a.inflationPct > -100 &&
		a.inflationPct <= 100 &&
		Number.isFinite(a.discountPct) &&
		a.discountPct > -100 &&
		a.discountPct <= 100 &&
		typeof a.costsComplete === "boolean" &&
		Array.isArray(a.replacements) &&
		a.replacements.length <= 100 &&
		a.replacements.every(
			(r) =>
				r &&
				typeof r.id === "string" &&
				typeof r.name === "string" &&
				(r.amount === null ||
					(Number.isSafeInteger(r.amount) && r.amount >= 0)) &&
				Number.isInteger(r.firstYear) &&
				r.firstYear >= 1 &&
				r.firstYear <= 50 &&
				Number.isInteger(r.intervalYears) &&
				r.intervalYears >= 0 &&
				r.intervalYears <= 50,
		) &&
		new Set(a.replacements.map((r) => r.id)).size === a.replacements.length
	);
}
export function ownershipCost(input: {
	price: number;
	deposit: number;
	loan: number;
	rate: number;
	term: number;
	interestOnly: boolean;
	financedProductFee: number;
	totalCash: number | null;
	hasOtherFinancedCosts: boolean;
	budget: Budget | undefined;
	equity: EquityAssumptions;
	assumptions: OwnershipAssumptions;
}) {
	const {
		price,
		deposit,
		loan,
		rate,
		term,
		interestOnly,
		financedProductFee,
		totalCash,
		hasOtherFinancedCosts,
		budget,
		equity,
		assumptions: a,
	} = input;
	if (
		!validOwnership(a) ||
		!a.costsComplete ||
		totalCash === null ||
		hasOtherFinancedCosts ||
		!budget ||
		a.replacements.some((r) => r.amount === null)
	)
		return null;
	const recurring = [
		budget.council,
		budget.estate,
		budget.insurance,
		budget.utilities,
		budget.broadband,
		budget.maintenance,
		budget.otherHousing,
	];
	if (recurring.some((v) => v === null)) return null;
	const sale = projectEquity(price, loan, rate, term, interestOnly, equity);
	if (!sale) return null;
	const annualBase =
		recurring.reduce<number>((sum, v) => sum + (v ?? 0), 0) * 12;
	const schedule = mortgage(loan, rate, term, interestOnly).schedule;
	const months = equity.years * 12;
	const initialCosts = totalCash - deposit;
	let nominalCash = deposit + initialCosts,
		nominalEconomic = initialCosts + financedProductFee;
	let discountedCash = nominalCash,
		discountedEconomic = nominalEconomic;
	let totalInterest = 0,
		recurringTotal = 0,
		replacementTotal = 0,
		payments = 0;
	const discount = (year: number) => (1 + a.discountPct / 100) ** year;
	for (let month = 1; month <= months; month++) {
		const payment = schedule[month - 1];
		if (!payment) continue;
		payments += payment.payment;
		totalInterest += payment.interest;
		nominalCash += payment.payment;
		nominalEconomic += payment.interest;
		discountedCash += payment.payment / discount(month / 12);
		discountedEconomic += payment.interest / discount(month / 12);
	}
	for (let year = 1; year <= equity.years; year++) {
		const inflation = (1 + a.inflationPct / 100) ** (year - 1);
		const recurringYear = annualBase * inflation;
		const replacements = a.replacements
			.filter(
				(r) =>
					year >= r.firstYear &&
					(year === r.firstYear ||
						(r.intervalYears > 0 &&
							(year - r.firstYear) % r.intervalYears === 0)),
			)
			.reduce((sum, r) => sum + (r.amount ?? 0) * inflation, 0);
		recurringTotal += recurringYear;
		replacementTotal += replacements;
		nominalCash += recurringYear + replacements;
		nominalEconomic += recurringYear + replacements;
		discountedCash += (recurringYear + replacements) / discount(year);
		discountedEconomic += (recurringYear + replacements) / discount(year);
	}
	nominalCash += sale.sellingCost;
	nominalEconomic += sale.sellingCost;
	discountedCash += sale.sellingCost / discount(equity.years);
	discountedEconomic += sale.sellingCost / discount(equity.years);
	if (
		![nominalCash, nominalEconomic, discountedCash, discountedEconomic].every(
			Number.isFinite,
		)
	)
		return null;
	return {
		nominalCash,
		nominalEconomic,
		discountedCash,
		discountedEconomic,
		totalInterest,
		recurringTotal,
		replacementTotal,
		payments,
		initialCosts,
		sale,
	};
}

export type EnergyOption = {
	id: string;
	name: string;
	initialCost: number | null;
	annualSaving: number | null;
	annualService: number | null;
	replacementCost: number | null;
	replacementInterval: number | null;
	notes: string;
};
export function validEnergyOptions(x: unknown): x is EnergyOption[] {
	if (!Array.isArray(x) || x.length > 40) return false;
	return (
		x.every(
			(v) =>
				v &&
				typeof v.id === "string" &&
				v.id.length > 0 &&
				typeof v.name === "string" &&
				typeof v.notes === "string" &&
				[
					v.initialCost,
					v.annualSaving,
					v.annualService,
					v.replacementCost,
				].every((n) => n === null || (Number.isSafeInteger(n) && n >= 0)) &&
				(v.replacementInterval === null ||
					(Number.isInteger(v.replacementInterval) &&
						v.replacementInterval >= 0 &&
						v.replacementInterval <= 50)),
		) && new Set(x.map((v) => v.id)).size === x.length
	);
}
/** User estimates only. No savings, equipment performance or energy price is inferred. */
export function energyScenario(
	option: EnergyOption,
	years: number,
	inflationPct: number,
	discountPct: number,
	savingMultiplier = 1,
) {
	if (
		!validEnergyOptions([option]) ||
		![
			option.initialCost,
			option.annualSaving,
			option.annualService,
			option.replacementCost,
			option.replacementInterval,
		].every((x) => x !== null) ||
		!Number.isInteger(years) ||
		years < 0 ||
		years > 50 ||
		![inflationPct, discountPct].every(
			(x) => Number.isFinite(x) && x > -100 && x <= 100,
		) ||
		!Number.isFinite(savingMultiplier) ||
		savingMultiplier < 0
	)
		return null;
	let nominal = -(option.initialCost ?? 0),
		discounted = nominal,
		payback: number | null = option.initialCost === 0 ? 0 : null;
	for (let year = 1; year <= years; year++) {
		const inflation = (1 + inflationPct / 100) ** (year - 1);
		const replacement =
			option.replacementInterval && year % option.replacementInterval === 0
				? (option.replacementCost ?? 0)
				: 0;
		const net =
			((option.annualSaving ?? 0) * savingMultiplier -
				(option.annualService ?? 0) -
				replacement) *
			inflation;
		nominal += net;
		discounted += net / (1 + discountPct / 100) ** year;
		if (payback === null && nominal >= 0) payback = year;
	}
	return Number.isFinite(nominal) && Number.isFinite(discounted)
		? { nominal, discounted, payback }
		: null;
}

export type NewBuildPremiumInputs = {
	resalePrice: number | null;
	contributionPct: number;
	equipmentValue: number;
};
export const newBuildPremiumDefaults: NewBuildPremiumInputs = {
	resalePrice: null,
	contributionPct: 0,
	equipmentValue: 0,
};
export function validNewBuildPremium(x: unknown): x is NewBuildPremiumInputs {
	if (!x || typeof x !== "object") return false;
	const v = x as NewBuildPremiumInputs;
	return (
		(v.resalePrice === null ||
			(Number.isSafeInteger(v.resalePrice) && v.resalePrice >= 0)) &&
		Number.isFinite(v.contributionPct) &&
		v.contributionPct >= 0 &&
		v.contributionPct <= 100 &&
		Number.isSafeInteger(v.equipmentValue) &&
		v.equipmentValue >= 0
	);
}
/** Prices and values are in pence; the comparison is not a valuation. */
export function newBuildPremium(price: number, input: NewBuildPremiumInputs) {
	if (
		!Number.isSafeInteger(price) ||
		price <= 0 ||
		!validNewBuildPremium(input) ||
		input.resalePrice === null ||
		input.resalePrice <= 0
	)
		return null;
	const contribution = Math.round((price * input.contributionPct) / 100);
	const comparison = price - contribution - input.equipmentValue;
	const premium = comparison - input.resalePrice;
	return {
		contribution,
		comparison,
		premium,
		premiumPct: (premium / input.resalePrice) * 100,
	};
}

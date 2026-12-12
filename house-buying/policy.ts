import { addDays, sdlt } from "./domain";
export const policyRules = {
	sdlt: {
		id: "england-residential-2025-04",
		effectiveFrom: "2025-04-01",
		checkedAt: "2026-12-11",
		source: "https://www.gov.uk/stamp-duty-land-tax/residential-property-rates",
	},
	lisa: {
		id: "lisa-2026-10-29",
		effectiveFrom: "2026-10-29",
		checkedAt: "2026-12-11",
		source:
			"https://www.gov.uk/government/publications/lifetime-isa-withdrawal-charge/reduce-lifetime-isa-withdrawal-charge-for-properties-over-the-property-price-cap",
	},
} as const;
export function taxEstimate(
	price: number,
	firstTime: string,
	effectiveDate: string,
	surcharge: string,
	complex: boolean,
	ruleVersion: string = policyRules.sdlt.id,
	mainHome: string = "unknown",
) {
	if (ruleVersion !== policyRules.sdlt.id)
		return {
			status:
				"This SDLT rule version is not supported; choose an available version explicitly.",
			value: null,
		};
	if (!effectiveDate || !addDays(effectiveDate, 0))
		return {
			status: "Enter a valid effective date to select the applicable rule.",
			value: null,
		};
	if (effectiveDate < policyRules.sdlt.effectiveFrom)
		return {
			status: "This effective date is outside the supported rule period.",
			value: null,
		};
	if (complex || !["none", "unknown"].includes(surcharge))
		return {
			status:
				"This purchase requires a specialist or the official calculator; this case is not supported.",
			value: null,
		};
	if (
		surcharge === "unknown" ||
		(mainHome !== "no" &&
			(firstTime === "unknown" ||
				(firstTime === "yes" && mainHome === "unknown")))
	)
		return {
			status:
				"Eligibility or surcharge status is unknown; figures below are conditional examples only.",
			value: null,
		};
	return {
		status:
			effectiveDate > policyRules.sdlt.checkedAt
				? "Estimate using rules checked on 11 December 2026; future rules may change."
				: "Estimate for simple residential purchase.",
		value: sdlt(price, firstTime === "yes" && mainHome === "yes"),
	};
}

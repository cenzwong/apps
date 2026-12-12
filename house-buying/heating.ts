export type HeatingInputs = {
	demand: number;
	gasPrice: number;
	electricityPrice: number;
	boilerEfficiency: number;
	heatPumpSpf: number;
	includeStanding: boolean;
	gasStanding: number;
};
/** Illustrative inputs copied from the reference, not current tariff quotes. */
export const heatingDefaults: HeatingInputs = {
	demand: 6000,
	gasPrice: 10.96,
	electricityPrice: 32.69,
	boilerEfficiency: 91,
	heatPumpSpf: 2.9,
	includeStanding: true,
	gasStanding: 108,
};
export function validHeating(value: unknown): value is HeatingInputs {
	if (!value || typeof value !== "object") return false;
	const v = value as HeatingInputs;
	return (
		Number.isFinite(v.demand) &&
		v.demand >= 0 &&
		v.demand <= 100000 &&
		Number.isFinite(v.gasPrice) &&
		v.gasPrice >= 0 &&
		v.gasPrice <= 1000 &&
		Number.isFinite(v.electricityPrice) &&
		v.electricityPrice >= 0 &&
		v.electricityPrice <= 1000 &&
		Number.isFinite(v.boilerEfficiency) &&
		v.boilerEfficiency > 0 &&
		v.boilerEfficiency <= 100 &&
		Number.isFinite(v.heatPumpSpf) &&
		v.heatPumpSpf > 0 &&
		v.heatPumpSpf <= 10 &&
		typeof v.includeStanding === "boolean" &&
		Number.isFinite(v.gasStanding) &&
		v.gasStanding >= 0 &&
		v.gasStanding <= 10000
	);
}
export function heatingCosts(v: HeatingInputs) {
	if (!validHeating(v)) return null;
	const gas =
		((v.demand / (v.boilerEfficiency / 100)) * v.gasPrice) / 100 +
		(v.includeStanding ? v.gasStanding : 0);
	const heatPump = ((v.demand / v.heatPumpSpf) * v.electricityPrice) / 100;
	return {
		gas,
		heatPump,
		difference: gas - heatPump,
		tenYears: (gas - heatPump) * 10,
	};
}

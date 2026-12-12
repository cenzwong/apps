export type WwhrInputs = {
	people: number;
	minutes: number;
	flow: number;
	recovery: number;
	cold: number;
	shower: number;
	system: "gas" | "heat-pump" | "electric";
	price: number;
	efficiency: number;
};
export const wwhrDefaults: WwhrInputs = {
	people: 2,
	minutes: 15,
	flow: 9,
	recovery: 40,
	cold: 12,
	shower: 40,
	system: "gas",
	price: 7,
	efficiency: 0.9,
};
export const wwhrPresets = {
	gas: { price: 7, efficiency: 0.9 },
	"heat-pump": { price: 25, efficiency: 2.5 },
	electric: { price: 25, efficiency: 1 },
} as const;
export function validWwhr(value: unknown): value is WwhrInputs {
	if (!value || typeof value !== "object") return false;
	const v = value as WwhrInputs;
	return (
		Number.isInteger(v.people) &&
		v.people >= 1 &&
		v.people <= 10 &&
		Number.isFinite(v.minutes) &&
		v.minutes >= 0 &&
		v.minutes <= 60 &&
		Number.isFinite(v.flow) &&
		v.flow >= 0 &&
		v.flow <= 30 &&
		Number.isFinite(v.recovery) &&
		v.recovery >= 0 &&
		v.recovery <= 100 &&
		Number.isFinite(v.cold) &&
		v.cold >= 0 &&
		v.cold <= 30 &&
		Number.isFinite(v.shower) &&
		v.shower >= 25 &&
		v.shower <= 55 &&
		["gas", "heat-pump", "electric"].includes(v.system) &&
		Number.isFinite(v.price) &&
		v.price >= 0 &&
		v.price <= 1000 &&
		Number.isFinite(v.efficiency) &&
		v.efficiency > 0 &&
		v.efficiency <= 10
	);
}
/** Water is approximated as 4.186 kJ/(litre °C); cost is in pounds. */
export function calculateWwhr(v: WwhrInputs) {
	if (!validWwhr(v) || v.shower <= v.cold) return null;
	const heatKwh =
		(((v.people * v.minutes * v.flow * 365 * (v.shower - v.cold) * 4.186) /
			3600) *
			v.recovery) /
		100;
	const annualPounds = ((heatKwh / v.efficiency) * v.price) / 100;
	return {
		heatKwh,
		annualPounds,
		twentyYears: annualPounds * 20,
		thirtyYears: annualPounds * 30,
	};
}
